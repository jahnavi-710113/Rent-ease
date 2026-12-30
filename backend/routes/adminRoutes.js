const express = require('express');
const { getAllOrders, updateOrderStatus, getDashboardStats } = require('../controllers/adminController');
const { protect, admin } = require('../middlewares/authMiddleware');
const router = express.Router();

router.get('/orders', protect, admin, getAllOrders);
router.put('/orders/:id/status', protect, admin, updateOrderStatus);
router.get('/stats', protect, admin, getDashboardStats);

module.exports = router;