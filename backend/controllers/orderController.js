const Order = require('../models/Order');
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


