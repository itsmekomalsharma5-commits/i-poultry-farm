# GreenFeather Poultry Farm — Full-Stack E-Commerce & Advance Booking Platform

> *"Healthy Poultry. Fresh Products. Trusted Quality."*

A complete full-stack poultry farm e-commerce platform built with **React + TypeScript + Tailwind CSS**, **Node.js + Express**, and **MongoDB + Mongoose**. Supports browsing, quality-grade & price comparison, online shopping (immediate inventory), advance booking (scheduled & future-hatch stock), customer accounts, and a full Admin Dashboard.

---

## Project Structure

```text
├── backend/
│   ├── .env.example
│   ├── src/
│   │   ├── config/         # DB, env, Cloudinary, Razorpay config
│   │   ├── controllers/    # Auth, Products, Orders, Bookings, Inventory, Reports, Settings, Payments
│   │   ├── middleware/     # JWT auth, RBAC, Zod validation, rate limiting, multer upload, errors
│   │   ├── models/         # User, Category, Product, Address, Order, OrderItem, AdvanceBooking, Payment, InventoryHistory, AdminSettings, ContactInquiry
│   │   ├── routes/         # REST API route modules
│   │   ├── seeds/          # Initial categories, multi-quality products, admin & demo customer
│   │   ├── services/       # Atomic stock control, server-side pricing, Razorpay verification, reports
│   │   ├── utils/          # Error classes, code generators, Zod schemas
│   │   ├── app.js
│   │   └── server.js
│   └── tests/              # Integration tests (node --test + supertest + mongodb-memory-server)
└── frontend/
    ├── .env.example
    ├── public/images/      # Farm & poultry visual assets
    └── src/
        ├── api/            # Typed fetch wrappers
        ├── components/     # Layout, ProductCard, Comparison Modal, Dialogs, Badges
        ├── context/        # Auth, Cart, Theme (Light/Dark), Settings, Toast
        ├── pages/          # Storefront, Customer Portal & 8 Admin Dashboard Pages
        ├── types/          # TypeScript domain models
        └── utils/          # Currency/date formatters, WhatsApp URL builder
```

---

## Quick Start (Local Development)

### 1. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env`:
- **Database**: Set `MONGODB_URI` to your MongoDB / MongoDB Atlas URI. (In `development`, if no local MongoDB daemon is running, the server automatically starts an in-memory MongoDB instance so you can test immediately, or set `USE_IN_MEMORY_DB=true`.)
- **JWT Secret**: Replace `JWT_SECRET` with a long random string.
- **Optional External Keys** (add only if you want these integrations active):
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — If unset, uploaded product images save safely to `backend/uploads/`.
  - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` — If unset, the checkout page clearly marks Razorpay online payment as unavailable and allows **Cash on Delivery** and **Cash at Farm**.

Copy `frontend/.env.example` to `frontend/.env` (optional when using Vite proxy on port 5173):
```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install & Run Backend

```bash
cd backend
npm install
npm run seed   # Optional: server auto-seeds empty DB on startup
npm run dev
```

### 3. Install & Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## Default Seeded Accounts (Dev / Testing)

- **Admin Login** (`/admin/login`): `admin@greenfeatherfarm.com` / `Admin@12345` *(configured via `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD`)*
- **Demo Customer** (`/login`): `customer@greenfeatherfarm.com` / `Customer@123`

---

## Running Tests & Production Build

```bash
# Backend integration tests (7 suites covering auth, RBAC, orders, stock, bookings, reports)
cd backend
npm test

# Frontend TypeScript check & production Vite build
cd frontend
npm run build
```

