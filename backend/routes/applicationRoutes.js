const express = require('express');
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
