const fs = require('fs');
const path = require('path');

const base = __dirname;

const files = {
  'models/Application.js': `const mongoose = require('mongoose');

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
    itemImage: { type: String, default: '' },       // Product/table picture uploaded by user
    itemSpecs: { type: String, default: '' },       // Custom product requirement/specs
    idProofType: {
      type: String,
      enum: ['Aadhaar Card', 'PAN Card', 'Passport', 'Student ID', 'Driving License'],
      required: true,
    },
    idProofNumber: { type: String, required: true },
    idProofFile: { type: String, required: true },  // KYC ID proof image
    additionalNotes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Application', applicationSchema);
`,

  'controllers/applicationController.js': `const Application = require('../models/Application');

const createApplication = async (req, res) => {
  try {
    const appData = { ...req.body, user: req.user._id };
    const application = await Application.create(appData);
    res.status(201).json(application);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user._id })
      .populate('product', 'name image category')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('user', 'name email')
      .populate('product', 'name category image')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    application.status = status;
    if (adminNote !== undefined) application.adminNote = adminNote;
    await application.save();

    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createApplication,
  getMyApplications,
  getAllApplications,
  updateApplicationStatus,
};
`,
};

Object.entries(files).forEach(([rel, content]) => {
  const full = path.join(base, rel);
  fs.writeFileSync(full, content, 'utf8');
  console.log('Updated backend:', rel);
});

console.log('Backend Application model updated with itemImage & itemSpecs!');