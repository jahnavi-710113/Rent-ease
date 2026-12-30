const express = require('express');
const {
  createOrder,
  getMyOrders,
  requestMaintenance,
  requestReturn,
} = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');
const router = express.Router();

router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);
router.post('/:id/maintenance', protect, requestMaintenance);
router.post('/:id/return', protect, requestReturn);

module.exports = router;