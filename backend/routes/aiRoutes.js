const express = require('express');
const router = express.Router();
const { generateSummary, translateAndExtract } = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

router.post('/summary', protect, authorize('Admin'), generateSummary);
router.post('/translate-and-extract', protect, translateAndExtract);

module.exports = router;
