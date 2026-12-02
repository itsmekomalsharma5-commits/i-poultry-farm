import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { seedInitialData } from '../src/seeds/seedData.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';

let mongod;
let app;
let customerToken;
let adminToken;
let seededProducts = [];

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDatabase(mongod.getUri());
  await seedInitialData({ onlyIfEmpty: false });
  app = createApp();
});

test.after(async () => {
  await disconnectDatabase();
  if (mongod) await mongod.stop();
});

test('1. Health check and public settings work', async () => {
  const health = await request(app).get('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.status, 'ok');

  const settings = await request(app).get('/api/settings/public');
  assert.equal(settings.status, 200);
  assert.equal(settings.body.settings.tagline, 'Healthy Poultry. Fresh Products. Trusted Quality.');
  assert.equal(settings.body.settings.razorpayEnabled, false);
});

test('2. Customer registration hashes password, login & password reset work', async () => {
  const reg = await request(app).post('/api/auth/register').send({
    name: 'Ananya Deshmukh',
    email: 'ananya@example.com',
    phone: '9876501234',
    password: 'StrongPassword1',
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.body.token);
  customerToken = reg.body.token;

  const dbUser = await User.findOne({ email: 'ananya@example.com' }).select('+passwordHash');
  assert.ok(dbUser.passwordHash);
  assert.notEqual(dbUser.passwordHash, 'StrongPassword1');

  const login = await request(app).post('/api/auth/login').send({
    email: 'ananya@example.com',
    password: 'StrongPassword1',
  });
  assert.equal(login.status, 200);
  assert.ok(login.body.token);

  const forgot = await request(app).post('/api/auth/forgot-password').send({
    email: 'ananya@example.com',
  });
  assert.equal(forgot.status, 200);
  assert.ok(forgot.body.devResetCode);

  const reset = await request(app).post('/api/auth/reset-password').send({
    token: forgot.body.devResetCode,
    newPassword: 'UpdatedPassword2',
  });
  assert.equal(reset.status, 200);

  const loginNew = await request(app).post('/api/auth/login').send({
    email: 'ananya@example.com',
    password: 'UpdatedPassword2',
  });
  assert.equal(loginNew.status, 200);
  customerToken = loginNew.body.token;
});

test('3. Admin login and RBAC enforcement', async () => {
  const denied = await request(app)
    .get('/api/orders/admin/all')
    .set('Authorization', `Bearer ${customerToken}`);
  assert.equal(denied.status, 403);

  const adminLogin = await request(app).post('/api/auth/admin/login').send({
    email: env.seedAdminEmail,
    password: env.seedAdminPassword,
  });
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.body.user.role, 'admin');
  adminToken = adminLogin.body.token;
});

test('4. Product browsing, filtering, and admin product creation/editing', async () => {
  const list = await request(app).get('/api/products?category=eggs');
  assert.equal(list.status, 200);
  assert.ok(list.body.products.length >= 2);

  const all = await request(app).get('/api/products');
  seededProducts = all.body.products;
  assert.ok(seededProducts.length >= 9);

  const created = await request(app)
    .post('/api/products')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      name: 'Sonali Desi Chicks',
      categorySlug: 'chicks',
      breedOrType: 'Sonali Dual-Purpose',
      unit: 'per chick',
      age: '3 Days Old',
      vaccinationInfo: 'Marek & F1 Vaccinated',
      shortDescription: 'Active dual-purpose chicks',
      description: 'Hardy dual-purpose Sonali chicks suitable for free-range rearing.',
      qualityVariants: [
        { qualityName: 'Grade A+ Vaccinated', qualityBadge: 'A+', price: 52, stock: 100 },
        { qualityName: 'Standard Grade', qualityBadge: 'Standard', price: 44, stock: 80 },
      ],
    });
  assert.equal(created.status, 201);
  const newProductId = created.body.product._id;

  const edited = await request(app)
    .put(`/api/products/${newProductId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ isFeatured: true });
  assert.equal(edited.status, 200);
  assert.equal(edited.body.product.isFeatured, true);
});

test('5. Order placement, server-side pricing, deduplication, and cancellation stock restore', async () => {
  const eggProduct = seededProducts.find((p) => p.categorySlug === 'eggs');
  const variant = eggProduct.qualityVariants[0];
  const initialStock = variant.stock;

  const idempotencyKey = 'test-order-key-001';
  const orderPayload = {
    items: [
      {
        productId: eggProduct._id,
        qualityVariantId: variant._id,
        quantity: 2,
        purchaseMode: 'tray',
      },
    ],
    fulfillmentType: 'delivery',
    deliveryAddress: {
      fullName: 'Ananya Deshmukh',
      phone: '9876501234',
      line1: '12 Farm Lane',
      city: 'Pune',
      state: 'Maharashtra',
      postalCode: '411001',
    },
    paymentMethod: 'cod',
    idempotencyKey,
  };

  const placed = await request(app)
    .post('/api/orders')
    .set('Authorization', `Bearer ${customerToken}`)
    .send(orderPayload);
  assert.equal(placed.status, 201);
  assert.equal(placed.body.order.subtotal, variant.trayPrice * 2);

  // Duplicate order with same idempotencyKey returns existing order
  const dup = await request(app)
    .post('/api/orders')
    .set('Authorization', `Bearer ${customerToken}`)
    .send(orderPayload);
  assert.equal(dup.status, 200);
  assert.equal(dup.body.deduplicated, true);
  assert.equal(dup.body.order._id, placed.body.order._id);

  // Verify stock deducted (2 trays * 30 = 60 eggs)
  const afterOrderProd = await request(app).get(`/api/products/${eggProduct._id}`);
  const afterStock = afterOrderProd.body.product.qualityVariants[0].stock;
  assert.equal(afterStock, initialStock - 60);

  // Reject overselling
  const oversell = await request(app)
    .post('/api/orders')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      ...orderPayload,
      idempotencyKey: 'oversell-key',
      items: [
        {
          productId: eggProduct._id,
          qualityVariantId: variant._id,
          quantity: 10000,
          purchaseMode: 'unit',
        },
      ],
    });
  assert.equal(oversell.status, 400);

  // Admin cancels order -> stock restored
  const cancelled = await request(app)
    .put(`/api/orders/admin/${placed.body.order._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ orderStatus: 'cancelled', note: 'Customer requested cancel' });
  assert.equal(cancelled.status, 200);

  const restoredProd = await request(app).get(`/api/products/${eggProduct._id}`);
  assert.equal(restoredProd.body.product.qualityVariants[0].stock, initialStock);
});

test('6. Advance booking for out-of-stock item and admin confirmation', async () => {
  const outOfStockChick = seededProducts.find((p) =>
    p.qualityVariants.some((v) => v.stock === 0)
  );
  const variant = outOfStockChick.qualityVariants.find((v) => v.stock === 0);

  const bookingRes = await request(app)
    .post('/api/bookings')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      productId: outOfStockChick._id,
      qualityVariantId: variant._id,
      quantity: 50,
      preferredBookingDate: '2026-12-10',
      preferredDeliveryDate: '2026-12-20',
      preferredTimeSlot: 'Morning (7:00 AM - 11:00 AM)',
      fulfillmentType: 'pickup',
      customerName: 'Ananya Deshmukh',
      phone: '9876501234',
      address: '12 Farm Lane, Pune',
      notes: 'Will pick up in ventilated boxes',
    });
  assert.equal(bookingRes.status, 201);
  assert.equal(bookingRes.body.booking.status, 'Booking Requested');
  assert.equal(bookingRes.body.booking.isFutureStockBooking, true);

  const confirmRes = await request(app)
    .put(`/api/bookings/admin/${bookingRes.body.booking._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'Confirmed', internalAdminNotes: 'Batch #14 reserved' });
  assert.equal(confirmRes.status, 200);
  assert.equal(confirmRes.body.booking.status, 'Confirmed');
  assert.equal(confirmRes.body.booking.futureStockAllocated, true);
});

test('7. Payment config unavailable check, inventory adjustment, and admin reports', async () => {
  const payCfg = await request(app).get('/api/payments/config');
  assert.equal(payCfg.status, 200);
  assert.equal(payCfg.body.config.razorpayEnabled, false);

  const invRes = await request(app)
    .get('/api/inventory')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(invRes.status, 200);
  assert.ok(invRes.body.history.length > 0);

  const dashRes = await request(app)
    .get('/api/reports/dashboard')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(dashRes.status, 200);
  assert.ok(dashRes.body.summary.totalProducts >= 10);

  const repRes = await request(app)
    .get('/api/reports')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(repRes.status, 200);
  assert.ok(Array.isArray(repRes.body.reports.inventoryReport));

  const contactRes = await request(app).post('/api/contact').send({
    name: 'Vikram Rao',
    phone: '9811122233',
    subject: 'Bulk egg order',
    message: 'Need 40 trays per week for our hotel kitchen.',
  });
  assert.equal(contactRes.status, 201);
});

