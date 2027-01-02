const Application = require('../models/Application');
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
      return res.status(400).json({ message: 'Rental order already created' });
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


