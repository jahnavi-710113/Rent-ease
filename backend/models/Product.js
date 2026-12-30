const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, enum: ['Furniture', 'Appliances'], required: true },
    subCategory: { type: String },
    image: { type: String, required: true },
    description: { type: String, default: 'Premium quality product for your home.' },
    securityDeposit: { type: Number, required: true },
    tenurePricing: [
      {
        months: { type: Number, required: true },
        monthlyRent: { type: Number, required: true },
      },
    ],
    stock: { type: Number, default: 10 },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
