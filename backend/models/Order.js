const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
        name: { type: String, default: 'Rental Item' },
        image: { type: String, default: '' },
        tenureMonths: { type: Number, required: true },
        monthlyRent: { type: Number, required: true },
        quantity: { type: Number, default: 1 },
      },
    ],
    totalMonthlyRent: { type: Number, required: true },
    totalSecurityDeposit: { type: Number, required: true },
    deliveryDate: { type: Date, required: true },
    deliveryAddress: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Delivered', 'Active', 'Returned', 'Cancelled'],
      default: 'Pending',
    },
    maintenanceRequests: [
      {
        issue: String,
        status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    returnInfo: {
      requested: { type: Boolean, default: false },
      requestedAt: { type: Date },
      status: {
        type: String,
        enum: ['None', 'Requested', 'Picked Up', 'Completed'],
        default: 'None',
      },
      refundAmount: { type: Number, default: 0 },
      note: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema);
