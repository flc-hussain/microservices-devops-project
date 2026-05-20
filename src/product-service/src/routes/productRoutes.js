const express = require('express');
const Product = require('../models/Product');
const { authenticate, authorize } = require('../middleware/auth');
const router = express.Router();
router.get('/', async (req, res, next) => {
  try {
    const { q, category } = req.query;
    const filter = {};
    if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { description: new RegExp(q, 'i') }];
    if (category) filter.category = category;
    res.json(await Product.find(filter).sort('-createdAt'));
  } catch (error) { next(error); }
});
router.get('/:id', async (req, res, next) => {
  try { const p = await Product.findById(req.params.id); if (!p) return res.status(404).json({ message: 'Product not found' }); res.json(p); } catch (error) { next(error); }
});
router.post('/', authenticate, authorize('admin'), async (req, res, next) => {
  try { res.status(201).json(await Product.create(req.body)); } catch (error) { next(error); }
});
router.put('/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try { const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); res.json(p); } catch (error) { next(error); }
});
router.delete('/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try { await Product.findByIdAndDelete(req.params.id); res.status(204).end(); } catch (error) { next(error); }
});
router.post('/:id/reserve', authenticate, async (req, res, next) => {
  try {
    const qty = Number(req.body.quantity || 1);
    const product = await Product.findOneAndUpdate({ _id: req.params.id, stock: { $gte: qty } }, { $inc: { stock: -qty } }, { new: true });
    if (!product) return res.status(409).json({ message: 'Insufficient inventory' });
    res.json(product);
  } catch (error) { next(error); }
});
module.exports = router;
