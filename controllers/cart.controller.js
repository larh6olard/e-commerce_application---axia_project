import asyncHandler from '../utils/async.middleware.js';
import { AppError } from '../utils/error.middleware.js';
import cartModel from '../models/cart.model.js';
import productModel from '../models/product.model.js';
import couponModel from '../models/coupon.model.js';

const getOrCreateCart = async (userId) => {
  let cart = await cartModel.findOne({ user: userId }).populate('items.product', 'title price');
  if (!cart) cart = await cartModel.create({ user: userId, items: [] });
  return cart;
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  res.type('application/json').status(200).json(cart);
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = await productModel.findById(productId);
  if (!product || !product.isActive) throw new AppError(404, 'Product not found');
  if (qty > product.stock) throw new AppError(400, 'Insufficient stock');

  const cart = await getOrCreateCart(req.user.id);
  const existing = cart.items.find((it) => it.product.toString() === productId);
  if (existing) existing.qty += qty;
  else cart.items.push({ product: productId, qty, priceAtAdd: product.price });

  await cart.save();
  res.type('application/json').status(200).json(cart);
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { productId, qty } = req.body;
  if (qty < 1) throw new AppError(400, 'qty must be >= 1');
  const product = await productModel.findById(productId);
  if (!product) throw new AppError(404, 'Product not found');
  if (qty > product.stock) throw new AppError(400, 'Insufficient stock');

  const cart = await getOrCreateCart(req.user.id);
  const item = cart.items.find((it) => it.product.toString() === productId);
  if (!item) throw new AppError(404, 'Item not in cart');
  item.qty = qty;
  await cart.save();
  res.type('application/json').status(200).json(cart);
});

const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const cart = await getOrCreateCart(req.user.id);
  cart.items = cart.items.filter((it) => it.product.toString() !== productId);
  await cart.save();
  res.type('application/json').status(200).json(cart);
});

const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const coupon = await couponModel.findOne({ code: code?.toUpperCase(), active: true });
  if (!coupon) throw new AppError(404, 'Coupon not found');

  const now = new Date();
  if ((coupon.startsAt && coupon.startsAt > now) || (coupon.endsAt && coupon.endsAt < now)) {
    throw new AppError(400, 'Coupon is not active');
  }

  const cart = await getOrCreateCart(req.user.id);
  if (!cart.items.length) throw new AppError(400, 'Cart is empty');
  if (coupon.minSubtotal && cart.subtotal < coupon.minSubtotal) throw new AppError(400, 'Subtotal too low for coupon');

  // Compute discount
  let discount = 0;
  if (coupon.type === 'percent') discount = Math.round((coupon.value / 100) * cart.subtotal * 100) / 100;
  else discount = coupon.value;

  cart.coupon = coupon._id;
  cart.discount = Math.min(discount, cart.subtotal);
  await cart.save();

  res.type('application/json').status(200).json(cart);
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user.id);
  cart.items = [];
  cart.coupon = undefined;
  cart.discount = 0;
  await cart.save();
  res.type('application/json').status(200).json(cart);
});


export {getCart, addToCart, updateCartItem, removeCartItem, applyCoupon, clearCart}