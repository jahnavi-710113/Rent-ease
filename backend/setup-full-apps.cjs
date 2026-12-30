const fs = require('fs');
const path = require('path');

const base = __dirname;
['models', 'controllers', 'routes'].forEach((d) =>
  fs.mkdirSync(path.join(base, d), { recursive: true })
);

const files = {};

files['models/Application.js'] = `const mongoose = require('mongoose');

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

module.exports = mongoose.model('Application', applicationSchema);
`;

files['models/Order.js'] = `const mongoose = require('mongoose');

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

module.exports = mongoose.model('Order', orderSchema);
`;

files['controllers/applicationController.js'] = `const Application = require('../models/Application');
const Order = require('../models/Order');
const Product = require('../models/Product');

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
    const { status, adminNote, monthlyRent, securityDeposit } = req.body;
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    application.status = status;
    if (adminNote !== undefined) application.adminNote = adminNote;
    if (monthlyRent !== undefined && Number(monthlyRent) > 0) {
      application.monthlyRent = Number(monthlyRent);
    }
    if (securityDeposit !== undefined && Number(securityDeposit) > 0) {
      application.securityDeposit = Number(securityDeposit);
    }
    await application.save();

    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const bookApprovedApplication = async (req, res) => {
  try {
    const { deliveryDate, deliveryAddress } = req.body;
    const application = await Application.findById(req.params.id);

    if (!application) return res.status(404).json({ message: 'Application not found' });
    if (application.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your application' });
    }
    if (application.status !== 'Approved') {
      return res.status(400).json({ message: 'Admin must approve the application first' });
    }
    if (application.orderCreated) {
      return res.status(400).json({ message: 'Rental order already created for this application' });
    }

    let monthlyRent = application.monthlyRent || 699;
    let securityDeposit = application.securityDeposit || 1000;
    let itemImage = application.itemImage || '';
    let itemName = application.productName || 'Custom Rental Item';

    if (application.product) {
      const prod = await Product.findById(application.product);
      if (prod) {
        itemImage = itemImage || prod.image;
        itemName = prod.name;
        securityDeposit = prod.securityDeposit;
        const plan = prod.tenurePricing.find((t) => t.months === application.tenureMonths);
        monthlyRent = plan ? plan.monthlyRent : prod.tenurePricing[0]?.monthlyRent || monthlyRent;
      }
    }

    const order = await Order.create({
      user: req.user._id,
      items: [
        {
          product: application.product || null,
          name: itemName,
          image: itemImage,
          tenureMonths: application.tenureMonths,
          monthlyRent,
          quantity: 1,
        },
      ],
      totalMonthlyRent: monthlyRent,
      totalSecurityDeposit: securityDeposit,
      deliveryDate: deliveryDate || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      deliveryAddress: deliveryAddress || (application.address + ', ' + application.city + ' - ' + application.pincode),
      status: 'Confirmed',
    });

    application.orderCreated = true;
    application.orderId = order._id;
    await application.save();

    res.status(201).json({ message: 'Rental order confirmed!', order, application });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createApplication,
  getMyApplications,
  getAllApplications,
  updateApplicationStatus,
  bookApprovedApplication,
};
`;

files['routes/applicationRoutes.js'] = `const express = require('express');
const {
  createApplication,
  getMyApplications,
  getAllApplications,
  updateApplicationStatus,
  bookApprovedApplication,
} = require('../controllers/applicationController');
const { protect, admin } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', protect, createApplication);
router.get('/my', protect, getMyApplications);
router.get('/', protect, admin, getAllApplications);
router.put('/:id/status', protect, admin, updateApplicationStatus);
router.post('/:id/book', protect, bookApprovedApplication);

module.exports = router;
`;

files['controllers/orderController.js'] = `const Order = require('../models/Order');
const Product = require('../models/Product');

const createOrder = async (req, res) => {
  try {
    const { items, deliveryDate, deliveryAddress } = req.body;
    let totalMonthlyRent = 0;
    let totalSecurityDeposit = 0;

    for (const item of items) {
      if (item.product) {
        const product = await Product.findById(item.product);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        if (product.stock < item.quantity) {
          return res.status(400).json({ message: 'Not enough stock for ' + product.name });
        }
        totalMonthlyRent += item.monthlyRent * item.quantity;
        totalSecurityDeposit += product.securityDeposit * item.quantity;
        product.stock -= item.quantity;
        await product.save();
      } else {
        totalMonthlyRent += item.monthlyRent * item.quantity;
        totalSecurityDeposit += (item.securityDeposit || 1000) * item.quantity;
      }
    }

    const order = await Order.create({
      user: req.user._id,
      items,
      totalMonthlyRent,
      totalSecurityDeposit,
      deliveryDate,
      deliveryAddress,
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate(
      'items.product',
      'name image category'
    );
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const requestMaintenance = async (req, res) => {
  try {
    const { issue } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your order' });
    }
    order.maintenanceRequests.push({ issue });
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const requestReturn = async (req, res) => {
  try {
    const { note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your order' });
    }
    if (order.returnInfo?.requested) {
      return res.status(400).json({ message: 'Return already requested' });
    }
    if (['Returned', 'Cancelled'].includes(order.status)) {
      return res.status(400).json({ message: 'Order already closed' });
    }

    order.returnInfo = {
      requested: true,
      requestedAt: new Date(),
      status: 'Requested',
      refundAmount: order.totalSecurityDeposit,
      note: note || '',
    };
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createOrder, getMyOrders, requestMaintenance, requestReturn };
`;

files['server.js'] = `const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));
`;

Object.entries(files).forEach(([rel, content]) => {
  const full = path.join(base, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log('Wrote backend:', rel);
});

console.log('Backend full rental-application lifecycle ready!');