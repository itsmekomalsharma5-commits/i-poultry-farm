import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { InventoryHistory } from '../models/InventoryHistory.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { slugify } from '../utils/generateCode.js';
import { uploadImageBuffer } from '../services/uploadService.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    category,
    search,
    quality,
    minPrice,
    maxPrice,
    inStock,
    featured,
    sort = 'newest',
    includeInactive,
  } = req.query;

  const filter = {};
  if (includeInactive !== 'true') {
    filter.isActive = true;
  }
  if (category && category !== 'all') {
    filter.categorySlug = category;
  }
  if (featured === 'true') {
    filter.isFeatured = true;
  }
  if (search) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { name: regex },
      { breedOrType: regex },
      { shortDescription: regex },
      { description: regex },
      { brand: regex },
      { feedStage: regex },
    ];
  }

  let products = await Product.find(filter).populate('category', 'name slug').lean();

  // Filter by variant-level attributes (quality, price range, inStock)
  if (quality && quality !== 'all') {
    const qLower = quality.toLowerCase();
    products = products.filter((p) =>
      p.qualityVariants.some((v) => v.qualityName.toLowerCase().includes(qLower))
    );
  }

  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    products = products.filter((p) => p.qualityVariants.some((v) => v.price >= min));
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    products = products.filter((p) => p.qualityVariants.some((v) => v.price <= max));
  }

  if (inStock === 'true') {
    products = products.filter((p) =>
      p.qualityVariants.some((v) => v.isAvailable && v.stock > 0)
    );
  }

  const getMinPrice = (p) => Math.min(...p.qualityVariants.map((v) => v.price));
  const getMaxPrice = (p) => Math.max(...p.qualityVariants.map((v) => v.price));

  if (sort === 'price_asc') {
    products.sort((a, b) => getMinPrice(a) - getMinPrice(b));
  } else if (sort === 'price_desc') {
    products.sort((a, b) => getMaxPrice(b) - getMaxPrice(a));
  } else if (sort === 'name_asc') {
    products.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  res.json({ success: true, count: products.length, products });
});

export const getProductByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(idOrSlug);
  const query = isObjectId ? { _id: idOrSlug } : { slug: idOrSlug };

  const product = await Product.findOne(query).populate('category', 'name slug');
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  res.json({ success: true, product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const body = req.body;
  const category = await Category.findOne({ slug: body.categorySlug });
  if (!category) {
    throw new ApiError(400, 'Invalid category selected');
  }

  let slug = slugify(body.name);
  const existingSlug = await Product.findOne({ slug });
  if (existingSlug) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const qualityVariants = (body.qualityVariants || []).map((v) => ({
    ...v,
    isAvailable: v.stock > 0 ? v.isAvailable !== false : false,
  }));

  const product = await Product.create({
    ...body,
    slug,
    category: category._id,
    qualityVariants,
  });

  // Log initial stock in InventoryHistory
  for (const variant of product.qualityVariants) {
    if (variant.stock > 0) {
      await InventoryHistory.create({
        product: product._id,
        productName: product.name,
        qualityVariantId: variant._id,
        qualityName: variant.qualityName,
        stockType: 'immediate',
        changeAmount: variant.stock,
        previousStock: 0,
        newStock: variant.stock,
        reason: 'initial_stock',
        referenceModel: 'Admin',
        referenceId: String(req.user._id),
        note: 'Initial product creation',
        performedBy: req.user._id,
      });
    }
  }

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    product,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, 'Product not found');

  const updates = { ...req.body };
  if (updates.categorySlug) {
    const category = await Category.findOne({ slug: updates.categorySlug });
    if (!category) throw new ApiError(400, 'Invalid category selected');
    updates.category = category._id;
  }

  if (Array.isArray(updates.qualityVariants)) {
    updates.qualityVariants = updates.qualityVariants.map((v) => ({
      ...v,
      isAvailable: v.stock > 0 ? v.isAvailable !== false : false,
    }));
  }

  Object.assign(product, updates);
  await product.save();

  res.json({
    success: true,
    message: 'Product updated successfully',
    product,
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new ApiError(404, 'Product not found');

  res.json({
    success: true,
    message: 'Product deleted permanently',
  });
});

export const uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No image file provided');
  }
  const uploaded = await uploadImageBuffer(req.file);
  res.status(201).json({
    success: true,
    image: {
      url: uploaded.url,
      publicId: uploaded.publicId,
      alt: req.body.alt || 'Poultry farm product',
    },
    storage: uploaded.storage,
  });
});

