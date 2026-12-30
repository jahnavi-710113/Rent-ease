const fs = require('fs');
const path = require('path');

const base = __dirname;
['config', 'models', 'middlewares', 'controllers', 'routes'].forEach((d) => {
  fs.mkdirSync(path.join(base, d), { recursive: true });
});

const files = {
  'package.json': JSON.stringify(
    {
      name: 'backend',
      version: '1.0.0',
      main: 'server.js',
      scripts: {
        start: 'node server.js',
        dev: 'nodemon server.js',
      },
      dependencies: {
        bcryptjs: '^2.4.3',
        cors: '^2.8.5',
        dotenv: '^16.4.5',
        express: '^4.19.2',
        jsonwebtoken: '^9.0.2',
        mongoose: '^8.4.0',
      },
      devDependencies: {
        nodemon: '^3.1.0',
      },
    },
    null,
    2
  ),

  '.env': `PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/rentease
JWT_SECRET=rentease_secret_key_12345
`,

  'config/db.js': `const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
  } catch (err) {
    console.error('MongoDB Error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
`,

  'models/User.js': `const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
`,

  'models/Product.js': `const mongoose = require('mongoose');

const tenurePricingSchema = new mongoose.Schema({
  months: { type: Number, required: true },
  monthlyRent: { type: Number, required: true },
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, enum: ['Furniture', 'Appliances'], required: true },
    subCategory: { type: String },
    image: { type: String, required: true },
    description: { type: String, default: 'Premium quality product for your home.' },
    securityDeposit: { type: Number, required: true },
    tenurePricing: [tenurePricingSchema],
    stock: { type: Number, default: 10 },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
`,

  'models/Order.js': `const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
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
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
`,

  'middlewares/authMiddleware.js': `const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Admin access only' });
  }
};

module.exports = { protect, admin };
`,

  'controllers/authController.js': `const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const user = await User.create({ name, email, password });
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { registerUser, loginUser };
`,

  'controllers/productController.js': `const Product = require('../models/Product');

const getProducts = async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (search) filter.name = { $regex: search, $options: 'i' };
    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    const created = await product.save();
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    Object.assign(product, req.body);
    const updated = await product.save();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct };
`,

  'controllers/orderController.js': `const Order = require('../models/Order');
const Product = require('../models/Product');

const createOrder = async (req, res) => {
  try {
    const { items, deliveryDate, deliveryAddress } = req.body;
    let totalMonthlyRent = 0;
    let totalSecurityDeposit = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: 'Product not found' });
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: 'Not enough stock for ' + product.name });
      }
      totalMonthlyRent += item.monthlyRent * item.quantity;
      totalSecurityDeposit += product.securityDeposit * item.quantity;
      product.stock -= item.quantity;
      await product.save();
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

module.exports = { createOrder, getMyOrders, requestMaintenance };
`,

  'controllers/adminController.js': `const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('items.product', 'name');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalProducts = await Product.countDocuments();
    const activeRentals = await Order.countDocuments({
      status: { $in: ['Active', 'Delivered', 'Confirmed'] },
    });
    const totalOrders = await Order.countDocuments();
    const orders = await Order.find();
    const mrr = orders.reduce((sum, o) => sum + o.totalMonthlyRent, 0);

    res.json({ totalUsers, totalProducts, activeRentals, totalOrders, mrr });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAllOrders, updateOrderStatus, getDashboardStats };
`,

  'routes/authRoutes.js': `const express = require('express');
const { registerUser, loginUser } = require('../controllers/authController');
const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

module.exports = router;
`,

  'routes/productRoutes.js': `const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
} = require('../controllers/productController');
const { protect, admin } = require('../middlewares/authMiddleware');
const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', protect, admin, createProduct);
router.put('/:id', protect, admin, updateProduct);

module.exports = router;
`,

  'routes/orderRoutes.js': `const express = require('express');
const {
  createOrder,
  getMyOrders,
  requestMaintenance,
} = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');
const router = express.Router();

router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);
router.post('/:id/maintenance', protect, requestMaintenance);

module.exports = router;
`,

  'routes/adminRoutes.js': `const express = require('express');
const {
  getAllOrders,
  updateOrderStatus,
  getDashboardStats,
} = require('../controllers/adminController');
const { protect, admin } = require('../middlewares/authMiddleware');
const router = express.Router();

router.get('/orders', protect, admin, getAllOrders);
router.put('/orders/:id/status', protect, admin, updateOrderStatus);
router.get('/stats', protect, admin, getDashboardStats);

module.exports = router;
`,

  'server.js': `const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));
`,

  'seeder.js': `const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const products = [
  {
    name: 'Napster Queen Bed',
    category: 'Furniture',
    subCategory: 'Bed',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800',
    securityDeposit: 1200,
    tenurePricing: [
      { months: 3, monthlyRent: 899 },
      { months: 12, monthlyRent: 649 },
      { months: 24, monthlyRent: 599 },
      { months: 36, monthlyRent: 577 },
    ],
    stock: 15,
  },
  {
    name: 'Comfy 3-Seater Sofa',
    category: 'Furniture',
    subCategory: 'Sofa',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
    securityDeposit: 1500,
    tenurePricing: [
      { months: 3, monthlyRent: 1099 },
      { months: 12, monthlyRent: 799 },
      { months: 36, monthlyRent: 699 },
    ],
    stock: 10,
  },
  {
    name: 'Samsung 190L Single Door Fridge',
    category: 'Appliances',
    subCategory: 'Fridge',
    image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800',
    securityDeposit: 1000,
    tenurePricing: [
      { months: 3, monthlyRent: 899 },
      { months: 12, monthlyRent: 624 },
      { months: 36, monthlyRent: 524 },
    ],
    stock: 20,
  },
  {
    name: 'LG 6kg Semi-Automatic Washing Machine',
    category: 'Appliances',
    subCategory: 'Washing Machine',
    image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800',
    securityDeposit: 800,
    tenurePricing: [
      { months: 3, monthlyRent: 699 },
      { months: 12, monthlyRent: 499 },
      { months: 36, monthlyRent: 392 },
    ],
    stock: 18,
  },
  {
    name: 'Mi 43-inch 4K Smart TV',
    category: 'Appliances',
    subCategory: 'TV',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800',
    securityDeposit: 2000,
    tenurePricing: [
      { months: 3, monthlyRent: 1499 },
      { months: 12, monthlyRent: 1099 },
      { months: 36, monthlyRent: 899 },
    ],
    stock: 8,
  },
];

const seedDB = async () => {
  try {
    await Product.deleteMany();
    await User.deleteMany({ email: 'admin@rentease.com' });
    await Product.insertMany(products);
    await User.create({
      name: 'Admin',
      email: 'admin@rentease.com',
      password: 'admin123',
      role: 'admin',
    });
    console.log('Database seeded! Admin: admin@rentease.com / admin123');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedDB();
`,
};

Object.entries(files).forEach(([relPath, content]) => {
  const fullPath = path.join(base, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log('Wrote:', relPath);
});

console.log('\\nBackend files created successfully!');