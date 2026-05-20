const mongoose = require('mongoose');
const itemSchema = new mongoose.Schema({ productId: String, name: String, quantity: Number, price: Number }, { _id: false });
const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  items: [itemSchema],
  totalAmount: { type: Number, required: true },
  status: { type: String, enum: ['created', 'confirmed', 'shipped', 'delivered', 'cancelled'], default: 'created' },
  shippingAddress: { type: String, required: true }
}, { timestamps: true });
module.exports = mongoose.model('Order', orderSchema);
