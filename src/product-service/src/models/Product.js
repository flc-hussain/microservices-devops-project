const mongoose = require('mongoose');
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, required: true, index: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  imageUrl: { type: String, default: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3' },
  sku: { type: String, unique: true, required: true }
}, { timestamps: true });
module.exports = mongoose.model('Product', productSchema);
