const express = require('express');
const axios = require('axios');
const Order = require('../models/Order');
const { authenticate, authorize } = require('../middleware/auth');
const { publishOrderCreated } = require('../events/publisher');
const router = express.Router();
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { items, shippingAddress } = req.body;
    if (!items?.length || !shippingAddress) return res.status(400).json({ message: 'items and shippingAddress are required' });
    let totalAmount = 0;
    const finalItems = [];
    for (const item of items) {
      const { data: product } = await axios.get(`${process.env.PRODUCT_SERVICE_URL || 'http://localhost:4002'}/api/products/${item.productId}`);
      await axios.post(`${process.env.PRODUCT_SERVICE_URL || 'http://localhost:4002'}/api/products/${item.productId}/reserve`, { quantity: item.quantity }, { headers: { Authorization: req.headers.authorization } });
      totalAmount += product.price * item.quantity;
      finalItems.push({ productId: product._id, name: product.name, quantity: item.quantity, price: product.price });
    }
    const order = await Order.create({ userId: req.user.id, items: finalItems, totalAmount, shippingAddress, status: 'confirmed' });
    await publishOrderCreated({ orderId: order._id, userId: req.user.id, totalAmount, items: finalItems });
    res.status(201).json(order);
  } catch (error) { next(error); }
});
router.get('/mine', authenticate, async (req, res, next) => {
  try { res.json(await Order.find({ userId: req.user.id }).sort('-createdAt')); } catch (error) { next(error); }
});
router.get('/', authenticate, authorize('admin'), async (req, res, next) => {
  try { res.json(await Order.find().sort('-createdAt')); } catch (error) { next(error); }
});
router.patch('/:id/status', authenticate, authorize('admin'), async (req, res, next) => {
  try { res.json(await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })); } catch (error) { next(error); }
});
module.exports = router;
