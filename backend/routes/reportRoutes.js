const express = require('express');
const router = express.Router();
const {
  createReport,
  getAllReports,
  getMyReports,
  deleteReport
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.post('/create', protect, createReport);
router.get('/my', protect, getMyReports);
router.get('/all', protect, authorize('Admin'), getAllReports);
router.delete('/:id', protect, deleteReport);

module.exports = router;
