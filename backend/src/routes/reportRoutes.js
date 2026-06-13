const express = require('express');
const router = express.Router();
const {
  getDashboardSummary,
  getLowStockProducts,
  getCategoryDistribution,
  getMonthlyActivity,
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/summary', protect, getDashboardSummary);
router.get('/low-stock', protect, getLowStockProducts);
router.get('/category-distribution', protect, getCategoryDistribution);
router.get('/monthly-activity', protect, getMonthlyActivity);

module.exports = router;
