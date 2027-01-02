const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// @desc Get all orders (Admin)
const getAllOrders = async (req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .populate('items.product', 'name');
  res.json(orders);
};

// @desc Update order status (Admin)
const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  order.status = status;
  await order.save();
  res.json(order);
};

// @desc Get dashboard stats (Admin)
const getDashboardStats = async (req, res) => {
  const totalUsers = await User.countDocuments({ role: 'user' });
  const totalProducts = await Product.countDocuments();
  const activeRentals = await Order.countDocuments({ status: { $in: ['Active', 'Delivered'] } });
  const totalOrders = await Order.countDocuments();

  const orders = await Order.find();
  const mrr = orders.reduce((sum, o) => sum + o.totalMonthlyRent, 0); // simplistic MRR

  res.json({ totalUsers, totalProducts, activeRentals, totalOrders, mrr });
};

module.exports = { getAllOrders, updateOrderStatus, getDashboardStats };

