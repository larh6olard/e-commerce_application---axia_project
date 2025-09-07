import asyncHandler from "../utils/async.middleware.js";
import { AppError } from "../utils/error.middleware.js";
import productModel from "../models/product.model.js";
import categoryModel from "../models/category.model.js";

const listProducts = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    minPrice,
    maxPrice,
    sort = "-createdAt",
    page = 1,
    limit = 12,
  } = req.query;
  const filter = { isActive: true };
  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (minPrice || maxPrice)
    filter.price = {
      ...(minPrice && { $gte: Number(minPrice) }),
      ...(maxPrice && { $lte: Number(maxPrice) }),
    };

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    productModel
      .find(filter)
      .populate("category", "name slug")
      .sort(sort)
      .skip(skip)
      .limit(Number(limit)),
    productModel.countDocuments(filter),
  ]);

  res
    .type("application/json")
    .status(200)
    .json({
      items,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await productModel
    .findOne({
      _id: req.params.id,
      isActive: true,
    })
    .populate("category", "name slug");
  if (!product) throw new AppError(404, "Product not found");
  res.type("application/json").status(200).json(product);
});

const createProduct = asyncHandler(async (req, res) => {
  const { title, description, price, stock, sku, category } = req.body;
  if (!title || price == null || stock == null)
    throw new AppError(400, "title, price, stock are required");
  if (category && !(await categoryModel.exists({ _id: category })))
    throw new AppError(400, "Invalid category");
  const product = await productModel.create({
    title,
    description,
    price,
    stock,
    sku,
    category,
  });
  res.type("application/json").status(201).json(product);
});

const updateProduct = asyncHandler(async (req, res) => {
  const updates = req.body;
  const product = await productModel.findByIdAndUpdate(req.params.id, updates, {
    new: true,
  });
  if (!product) throw new AppError(404, "Product not found");
  res.type("application/json").status(200).json(product);
});

const removeProduct = asyncHandler(async (req, res) => {
  const product = await productModel.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!product) throw new AppError(404, "Product not found");
  res.type("application/json").status(200).json({ ok: true });
});

export {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  removeProduct,
};
