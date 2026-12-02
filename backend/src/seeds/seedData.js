import { fileURLToPath } from 'url';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { AdminSettings } from '../models/AdminSettings.js';
import { InventoryHistory } from '../models/InventoryHistory.js';

const CATEGORIES = [
  {
    name: 'Chicks',
    slug: 'chicks',
    description: 'Healthy, vaccinated day-old and brooded chicks from certified parent stock.',
    image: '/images/chicks.jpg',
    displayOrder: 1,
  },
  {
    name: 'Chicken',
    slug: 'chicken',
    description: 'Farm-raised broilers, country birds, and heritage poultry with verified weight.',
    image: '/images/live-chicken.jpg',
    displayOrder: 2,
  },
  {
    name: 'Eggs',
    slug: 'eggs',
    description: 'Daily-collected white, brown, and free-range eggs sold per egg or per tray.',
    image: '/images/fresh-eggs.jpg',
    displayOrder: 3,
  },
  {
    name: 'Poultry Feed',
    slug: 'poultry-feed',
    description: 'Balanced starter, grower, finisher, and layer rations for healthy flock growth.',
    image: '/images/poultry-feed.jpg',
    displayOrder: 4,
  },
];

const buildProducts = (catMap) => [
  {
    name: 'Cobb 430Y Broiler Chicks',
    slug: 'cobb-430y-broiler-chicks',
    category: catMap.chicks,
    categorySlug: 'chicks',
    breedOrType: 'Cobb 430Y Commercial Broiler',
    unit: 'per chick',
    age: '1-2 Days Old (Day-Old)',
    vaccinationInfo: 'Marek’s & Ranikhet (F1) vaccinated at hatchery with certificate.',
    shortDescription: 'Fast-growing, high-livability broiler chicks ideal for commercial and small farms.',
    description:
      'Sourced from disease-free breeder flocks with strict biosecurity. Every batch undergoes weight grading, navel check, and primary hatchery vaccination before dispatch.',
    images: [{ url: '/images/chicks.jpg', alt: 'Healthy Cobb 430Y broiler chicks' }],
    isFeatured: true,
    tags: ['broiler', 'vaccinated', 'day-old'],
    qualityVariants: [
      {
        qualityName: 'Grade A+ Hatchery Vaccinated',
        qualityBadge: 'Premium A+',
        sku: 'CHK-C430-AP',
        price: 46,
        weight: '42-45g/chick',
        stock: 600,
        reservedFutureStock: 200,
        lowStockThreshold: 100,
        allowAdvanceBooking: true,
        isAvailable: true,
        notes: 'Top weight uniformity (>95%) + Marek & ND F1 vaccinated.',
      },
      {
        qualityName: 'Standard Farm Grade',
        qualityBadge: 'Standard',
        sku: 'CHK-C430-STD',
        price: 39,
        weight: '38-41g/chick',
        stock: 350,
        reservedFutureStock: 0,
        lowStockThreshold: 80,
        allowAdvanceBooking: true,
        isAvailable: true,
        notes: 'Healthy active chicks suitable for backyard & medium batches.',
      },
    ],
  },
  {
    name: 'Kadaknath Heritage Chicks',
    slug: 'kadaknath-heritage-chicks',
    category: catMap.chicks,
    categorySlug: 'chicks',
    breedOrType: 'Pure Black Kadaknath',
    unit: 'per chick',
    age: '7 Days Old (Brooded)',
    vaccinationInfo: 'Marek’s + Lasota vaccinated; ready for farmer brooding.',
    shortDescription: 'Hardy indigenous Kadaknath chicks prized for high protein and disease resilience.',
    description:
      'Authentic black-meat Kadaknath chicks raised in clean temperature-controlled brooders for the first 7 days to ensure strong survival for rural and urban poultry keepers.',
    images: [{ url: '/images/chicks.jpg', alt: 'Kadaknath heritage chicks' }],
    isFeatured: false,
    tags: ['heritage', 'kadaknath', 'desi'],
    qualityVariants: [
      {
        qualityName: 'Purebred Certified Grade',
        qualityBadge: 'Certified Pure',
        sku: 'CHK-KDK-PURE',
        price: 95,
        weight: '65g/chick',
        stock: 0,
        reservedFutureStock: 120,
        lowStockThreshold: 30,
        allowAdvanceBooking: true,
        expectedRestockDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        isAvailable: false,
        notes: 'Next hatchery batch arriving in 7 days — Advance Booking Open!',
      },
    ],
  },
  {
    name: 'BV-300 Layer Chicks',
    slug: 'bv-300-layer-chicks',
    category: catMap.chicks,
    categorySlug: 'chicks',
    breedOrType: 'BV-300 High-Yield White Layer',
    unit: 'per chick',
    age: '1 Day Old (Sexed Female)',
    vaccinationInfo: 'Marek’s, IBD & ND vaccinated.',
    shortDescription: 'High egg-producing sexed female layer chicks with superior feed conversion.',
    description:
      'Commercial sexed female BV-300 layer chicks bred for 310+ eggs per laying cycle with calm temperament and strong shell quality.',
    images: [{ url: '/images/chicks.jpg', alt: 'BV-300 layer chicks' }],
    isFeatured: false,
    tags: ['layer', 'egg-laying'],
    qualityVariants: [
      {
        qualityName: 'Sexed Female Grade A',
        qualityBadge: 'Grade A',
        sku: 'CHK-BV300-A',
        price: 58,
        weight: '39g/chick',
        stock: 420,
        reservedFutureStock: 50,
        lowStockThreshold: 60,
        allowAdvanceBooking: true,
        isAvailable: true,
      },
    ],
  },
  {
    name: 'Farm-Raised Live Broiler Chicken',
    slug: 'farm-raised-live-broiler-chicken',
    category: catMap.chicken,
    categorySlug: 'chicken',
    breedOrType: 'Healthy Farm Broiler (42 Days)',
    unit: 'per kg',
    shortDescription: 'Antibiotic-residue-free live broiler chicken fed natural grain & herbal supplements.',
    description:
      'Grown in spacious, ventilated barns with clean drinking water and balanced herbal nutrition. Available in two weight and quality grades for households, caterers, and meat retailers.',
    images: [{ url: '/images/live-chicken.jpg', alt: 'Farm raised live broiler chickens' }],
    isFeatured: true,
    tags: ['live-chicken', 'broiler', 'fresh'],
    qualityVariants: [
      {
        qualityName: 'Premium Export Grade (1.8-2.2 kg)',
        qualityBadge: 'Premium A+',
        sku: 'CHN-BRL-PRM',
        price: 165,
        weight: '2.0 kg avg',
        stock: 140,
        reservedFutureStock: 20,
        lowStockThreshold: 25,
        allowAdvanceBooking: true,
        isAvailable: true,
        notes: 'Tender, uniform weight, zero growth hormones.',
      },
      {
        qualityName: 'Standard Farm Grade (1.4-1.7 kg)',
        qualityBadge: 'Standard',
        sku: 'CHN-BRL-STD',
        price: 145,
        weight: '1.5 kg avg',
        stock: 210,
        reservedFutureStock: 0,
        lowStockThreshold: 25,
        allowAdvanceBooking: true,
        isAvailable: true,
        notes: 'Great everyday value for family meals and bulk orders.',
      },
    ],
  },
  {
    name: 'Free-Range Desi Country Chicken',
    slug: 'free-range-desi-country-chicken',
    category: catMap.chicken,
    categorySlug: 'chicken',
    breedOrType: 'Pasture-Raised Desi Bird',
    unit: 'per bird',
    shortDescription: 'Authentic pasture-foraged country chicken with rich traditional flavor.',
    description:
      'Raised outdoors on green pastures with natural grains, greens, and clean well water. Firm texture and deeply flavorful meat favored for traditional curries and slow-cooked dishes.',
    images: [{ url: '/images/live-chicken.jpg', alt: 'Free-range desi country chicken' }],
    isFeatured: true,
    tags: ['desi', 'free-range', 'country-chicken'],
    qualityVariants: [
      {
        qualityName: 'Organic Pasture Grade (1.4 kg bird)',
        qualityBadge: 'Free-Range Organic',
        sku: 'CHN-DESI-ORG',
        price: 490,
        weight: '1.4 kg/bird',
        stock: 55,
        reservedFutureStock: 10,
        lowStockThreshold: 12,
        allowAdvanceBooking: true,
        isAvailable: true,
      },
      {
        qualityName: 'Classic Farm Desi (1.1 kg bird)',
        qualityBadge: 'Farm Grade',
        sku: 'CHN-DESI-CLS',
        price: 390,
        weight: '1.1 kg/bird',
        stock: 42,
        reservedFutureStock: 0,
        lowStockThreshold: 10,
        allowAdvanceBooking: true,
        isAvailable: true,
      },
    ],
  },
  {
    name: 'Farm-Fresh Brown Country Eggs',
    slug: 'farm-fresh-brown-country-eggs',
    category: catMap.eggs,
    categorySlug: 'eggs',
    breedOrType: 'Free-Range Brown Layer Eggs',
    unit: 'per egg',
    trayQuantity: 30,
    shortDescription: 'Golden-yolk brown eggs collected fresh every morning. Buy per egg or 30-egg tray.',
    description:
      'Laid by pasture-foraging hens fed natural maize, soybean meal, and marigold extracts for rich golden yolks and strong shells. Sanitized, candled, and packed daily.',
    images: [{ url: '/images/fresh-eggs.jpg', alt: 'Farm fresh brown country eggs' }],
    isFeatured: true,
    tags: ['brown-eggs', 'free-range', 'tray'],
    qualityVariants: [
      {
        qualityName: 'Jumbo Organic Brown (60g+)',
        qualityBadge: 'Organic Jumbo',
        sku: 'EGG-BRN-JMB',
        price: 11,
        trayPrice: 310,
        weight: '60g+/egg (30/tray)',
        stock: 900,
        reservedFutureStock: 150,
        lowStockThreshold: 120,
        allowAdvanceBooking: true,
        isAvailable: true,
        notes: '30 eggs per tray at discounted tray rate.',
      },
      {
        qualityName: 'Regular Farm Brown (52-58g)',
        qualityBadge: 'Grade A Fresh',
        sku: 'EGG-BRN-REG',
        price: 9,
        trayPrice: 255,
        weight: '55g avg (30/tray)',
        stock: 1200,
        reservedFutureStock: 0,
        lowStockThreshold: 150,
        allowAdvanceBooking: true,
        isAvailable: true,
      },
    ],
  },
  {
    name: 'Daily Fresh White Table Eggs',
    slug: 'daily-fresh-white-table-eggs',
    category: catMap.eggs,
    categorySlug: 'eggs',
    breedOrType: 'BV-300 Fresh White Eggs',
    unit: 'per egg',
    trayQuantity: 30,
    shortDescription: 'Clean, protein-rich white farm eggs for homes, bakeries, and restaurants.',
    description:
      'Collected twice daily from hygienic layer houses and graded by weight and shell integrity. Available singly or in sturdy 30-egg pulp trays.',
    images: [{ url: '/images/fresh-eggs.jpg', alt: 'Daily fresh white table eggs' }],
    isFeatured: false,
    tags: ['white-eggs', 'bakery', 'tray'],
    qualityVariants: [
      {
        qualityName: 'Grade A Large White',
        qualityBadge: 'Grade A',
        sku: 'EGG-WHT-A',
        price: 7,
        trayPrice: 195,
        weight: '56g avg (30/tray)',
        stock: 1800,
        reservedFutureStock: 0,
        lowStockThreshold: 180,
        allowAdvanceBooking: true,
        isAvailable: true,
      },
      {
        qualityName: 'Economy Medium White',
        qualityBadge: 'Value Pack',
        sku: 'EGG-WHT-ECO',
        price: 6,
        trayPrice: 170,
        weight: '48g avg (30/tray)',
        stock: 950,
        reservedFutureStock: 0,
        lowStockThreshold: 150,
        allowAdvanceBooking: true,
        isAvailable: true,
      },
    ],
  },
  {
    name: 'NutriFlock Broiler Starter Feed',
    slug: 'nutriflock-broiler-starter-feed',
    category: catMap['poultry-feed'],
    categorySlug: 'poultry-feed',
    breedOrType: 'High-Protein Micro Crumble',
    unit: 'per bag',
    feedType: 'Crumble',
    feedStage: 'Starter',
    brand: 'GreenFeather NutriFlock',
    packSize: '50 kg bag',
    shortDescription: '22% protein balanced starter crumble for chicks (Day 1 to Day 21).',
    description:
      'Formulated by poultry nutritionists with maize, dehulled soybean meal, amino acids, probiotics, and toxin binders to maximize early gut health and skeletal growth.',
    images: [{ url: '/images/poultry-feed.jpg', alt: 'NutriFlock broiler starter feed' }],
    isFeatured: true,
    tags: ['starter', 'crumble', '50kg'],
    qualityVariants: [
      {
        qualityName: 'Pro-Immunity Herbal Enriched (50 kg)',
        qualityBadge: 'Pro Formula',
        sku: 'FED-STR-PRO',
        price: 2150,
        weight: '50 kg Bag',
        stock: 48,
        reservedFutureStock: 10,
        lowStockThreshold: 10,
        allowAdvanceBooking: true,
        isAvailable: true,
        notes: 'Includes organic probiotics & coccidiostat-free herbal support.',
      },
      {
        qualityName: 'Standard Starter Crumble (50 kg)',
        qualityBadge: 'Standard',
        sku: 'FED-STR-STD',
        price: 1920,
        weight: '50 kg Bag',
        stock: 64,
        reservedFutureStock: 0,
        lowStockThreshold: 12,
        allowAdvanceBooking: true,
        isAvailable: true,
      },
    ],
  },
  {
    name: 'NutriFlock Grower & Finisher Pellet',
    slug: 'nutriflock-grower-finisher-pellet',
    category: catMap['poultry-feed'],
    categorySlug: 'poultry-feed',
    breedOrType: 'Steam-Pelleted Energy Ration',
    unit: 'per bag',
    feedType: 'Pellet',
    feedStage: 'Finisher',
    brand: 'GreenFeather NutriFlock',
    packSize: '50 kg bag',
    shortDescription: 'Steam-cooked poultry pellets for optimal FCR and healthy weight gain.',
    description:
      'Low-dust 3mm steam pellets designed for Weeks 3-6 broilers and growing birds. Enhances digestibility and reduces feed wastage.',
    images: [{ url: '/images/poultry-feed.jpg', alt: 'NutriFlock finisher pellet feed' }],
    isFeatured: false,
    tags: ['finisher', 'pellet', '50kg'],
    qualityVariants: [
      {
        qualityName: 'High-Energy Finisher Pellet (50 kg)',
        qualityBadge: 'High FCR',
        sku: 'FED-FIN-HE',
        price: 2040,
        weight: '50 kg Bag',
        stock: 36,
        reservedFutureStock: 0,
        lowStockThreshold: 10,
        allowAdvanceBooking: true,
        isAvailable: true,
      },
      {
        qualityName: 'Grower Balance Pellet (25 kg)',
        qualityBadge: 'Compact 25kg',
        sku: 'FED-GRW-25',
        price: 1060,
        weight: '25 kg Bag',
        stock: 11,
        reservedFutureStock: 0,
        lowStockThreshold: 15,
        allowAdvanceBooking: true,
        isAvailable: true,
        notes: 'Low stock — convenient 25 kg pack for smallholders.',
      },
    ],
  },
  {
    name: 'GoldenShell Layer Mash Feed',
    slug: 'goldenshell-layer-mash-feed',
    category: catMap['poultry-feed'],
    categorySlug: 'poultry-feed',
    breedOrType: 'Calcium-Rich Layer Mash',
    unit: 'per bag',
    feedType: 'Mash',
    feedStage: 'Layer',
    brand: 'GoldenShell Agri',
    packSize: '50 kg bag',
    shortDescription: 'Calcium & Vitamin D3 enriched layer mash for strong eggshells and peak lay.',
    description:
      'Specially balanced for laying hens (18+ weeks) with limestone grit, oyster shell calcium, methionine, and natural yolk enhancers.',
    images: [{ url: '/images/poultry-feed.jpg', alt: 'GoldenShell layer mash feed' }],
    isFeatured: false,
    tags: ['layer', 'mash', 'calcium'],
    qualityVariants: [
      {
        qualityName: 'Peak-Lay Phase 1 Mash (50 kg)',
        qualityBadge: 'Peak Lay',
        sku: 'FED-LAY-P1',
        price: 1850,
        weight: '50 kg Bag',
        stock: 52,
        reservedFutureStock: 0,
        lowStockThreshold: 10,
        allowAdvanceBooking: true,
        isAvailable: true,
      },
    ],
  },
];

export const seedInitialData = async ({ onlyIfEmpty = false } = {}) => {
  const existingProductsCount = await Product.countDocuments();
  if (onlyIfEmpty && existingProductsCount > 0) {
    return { skipped: true };
  }

  // Ensure default AdminSettings
  await AdminSettings.findOneAndUpdate(
    { singletonKey: 'farm_settings' },
    { $setOnInsert: { singletonKey: 'farm_settings' } },
    { upsert: true, new: true }
  );

  // Ensure Admin user
  let adminUser = await User.findOne({ email: env.seedAdminEmail.toLowerCase() });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'Farm Administrator',
      email: env.seedAdminEmail.toLowerCase(),
      phone: '+91 98765 43210',
      passwordHash: await User.hashPassword(env.seedAdminPassword),
      role: 'admin',
    });
  }

  // Ensure Demo Customer user (for quick testing)
  const demoCustomerEmail = 'customer@greenfeatherfarm.com';
  let demoCustomer = await User.findOne({ email: demoCustomerEmail });
  if (!demoCustomer) {
    demoCustomer = await User.create({
      name: 'Ramesh Patil',
      email: demoCustomerEmail,
      phone: '+91 98230 11223',
      passwordHash: await User.hashPassword('Customer@123'),
      role: 'customer',
    });
  }

  // Upsert Categories
  const catMap = {};
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true }
    );
    catMap[cat.slug] = doc._id;
  }

  // Insert products if none exist
  if (existingProductsCount === 0) {
    const productsToCreate = buildProducts(catMap);
    for (const item of productsToCreate) {
      const created = await Product.create(item);
      for (const variant of created.qualityVariants) {
        if (variant.stock > 0) {
          await InventoryHistory.create({
            product: created._id,
            productName: created.name,
            qualityVariantId: variant._id,
            qualityName: variant.qualityName,
            stockType: 'immediate',
            changeAmount: variant.stock,
            previousStock: 0,
            newStock: variant.stock,
            reason: 'initial_stock',
            referenceModel: 'Seed',
            referenceId: 'seed',
            note: 'Initial farm catalog stock',
            performedBy: adminUser._id,
          });
        }
      }
    }
  }

  return { skipped: false };
};

// Direct CLI execution: node src/seeds/seedData.js
const isDirectRun = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirectRun) {
  (async () => {
    try {
      await connectDatabase();
      const res = await seedInitialData({ onlyIfEmpty: false });
      console.log('Seed completed:', res);
    } catch (err) {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    } finally {
      await disconnectDatabase();
    }
  })();
}

