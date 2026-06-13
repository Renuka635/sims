const Product = require('../models/Product');
const Supplier = require('../models/Supplier');
const Transaction = require('../models/Transaction');

// @desc    Get dashboard summary statistics
// @route   GET /api/reports/summary
// @access  Private
const getDashboardSummary = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({});
    const totalSuppliers = await Supplier.countDocuments({});

    // Low stock count
    const lowStockProducts = await Product.countDocuments({
      $expr: { $lte: ['$quantity', '$minStockThreshold'] },
    });

    // Total stock value
    const products = await Product.find({});
    const totalStockValue = products.reduce((acc, prod) => acc + (prod.quantity * prod.unitPrice), 0);

    // Recent activity (latest 5 transactions)
    const recentActivity = await Transaction.find({})
      .populate('product', 'name productId')
      .populate('performedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      totalProducts,
      totalSuppliers,
      lowStockProducts,
      totalStockValue,
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get low stock products
// @route   GET /api/reports/low-stock
// @access  Private
const getLowStockProducts = async (req, res) => {
  try {
    const lowStock = await Product.find({
      $expr: { $lte: ['$quantity', '$minStockThreshold'] },
    }).populate('supplier', 'name contactPerson phone email');

    res.status(200).json(lowStock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get stock distribution by category (for pie chart)
// @route   GET /api/reports/category-distribution
// @access  Private
const getCategoryDistribution = async (req, res) => {
  try {
    const distribution = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          value: { $sum: '$quantity' },
          productCount: { $sum: 1 },
          totalValue: { $sum: { $multiply: ['$quantity', '$unitPrice'] } },
        },
      },
      {
        $project: {
          category: '$_id',
          value: 1,
          productCount: 1,
          totalValue: 1,
          _id: 0,
        },
      },
    ]);

    res.status(200).json(distribution);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get monthly activity (Stock In vs Stock Out count)
// @route   GET /api/reports/monthly-activity
// @access  Private
const getMonthlyActivity = async (req, res) => {
  try {
    // Aggregating last 6 months of transactions
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const activity = await Transaction.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            type: '$type',
          },
          count: { $sum: 1 },
          quantity: { $sum: '$quantity' },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 },
      },
    ]);

    // Map month integers to names
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Format results to make them easy to consume by Recharts
    // [{ name: 'Jan', stockIn: 120, stockOut: 80 }, ...]
    const formattedDataMap = {};

    // Initialize last 6 months
    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - 5 + i);
      const mName = monthNames[d.getMonth()];
      const year = d.getFullYear();
      const key = `${year}-${d.getMonth() + 1}`;
      formattedDataMap[key] = {
        name: `${mName} ${year.toString().slice(-2)}`,
        'Stock In': 0,
        'Stock Out': 0,
        'Update': 0,
      };
    }

    activity.forEach((item) => {
      const key = `${item._id.year}-${item._id.month}`;
      if (formattedDataMap[key]) {
        // We'll map the quantity sum or counts. Let's map quantity absolute.
        const type = item._id.type;
        formattedDataMap[key][type] = Math.abs(item.quantity);
      }
    });

    const formattedData = Object.values(formattedDataMap);
    res.status(200).json(formattedData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardSummary,
  getLowStockProducts,
  getCategoryDistribution,
  getMonthlyActivity,
};
