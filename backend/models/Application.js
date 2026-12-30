const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    productName: { type: String, default: 'Custom / General Rental' },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    occupation: {
      type: String,
      enum: ['Student', 'Working Professional', 'Other'],
      default: 'Working Professional',
    },
    organization: { type: String, default: '' },
    address: { type: String, required: true },
    city: { type: String, required: true },
    pincode: { type: String, required: true },
    tenureMonths: { type: Number, required: true },
    itemImage: { type: String, default: '' },
    itemSpecs: { type: String, default: '' },
    idProofType: {
      type: String,
      enum: ['Aadhaar Card', 'PAN Card', 'Passport', 'Student ID', 'Driving License'],
      required: true,
    },
    idProofNumber: { type: String, required: true },
    idProofFile: { type: String, required: true },
    additionalNotes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    adminNote: { type: String, default: '' },
    monthlyRent: { type: Number, default: 699 },
    securityDeposit: { type: Number, default: 1000 },
    orderCreated: { type: Boolean, default: false },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Application || mongoose.model('Application', applicationSchema);
