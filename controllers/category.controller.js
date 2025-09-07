import slugify from "slugify";
import asyncHandler from "../utils/async.middleware.js";
import { AppError } from "../utils/error.middleware.js";
import categoryModel from "../models/category.model.js";

const listCategories = asyncHandler(async (req, res) => {
  const cats = await categoryModel.find({}).sort("name");
  res.type("application/json").status(200).json(cats);
});

const createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) throw new AppError(400, "name required");
  const cat = await categoryModel.create({
    name,
    slug: slugify(name, { lower: true, strict: true }),
  });
  res.type("application/json").status(201).json(cat);
});

const updateCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) throw new AppError(400, "name required");
  const cat = await categoryModel.findByIdAndUpdate(
    req.params.id,
    { name, slug: slugify(name, { lower: true, strict: true }) },
    { new: true }
  );
  if (!cat) throw new AppError(404, "Category not found");
  res.type("application/json").status(200).json(cat);
});

const deleteCategory = asyncHandler(async (req, res) => {
  const cat = await categoryModel.findByIdAndDelete(req.params.id);
  if (!cat) throw new AppError(404, "Category not found");
  res.type("application/json").status(200).json({ ok: true });
});

export { listCategories, createCategory, updateCategory, deleteCategory };
