const express = require('express');
const router = express.Router();
const { getPendingPayments, payBeneficiary, getPaymentHistory } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/pending', protect, authorize('Admin'), getPendingPayments);
router.post('/pay', protect, authorize('Admin'), payBeneficiary);
router.get('/history', protect, authorize('Admin'), getPaymentHistory);

module.exports = router;
