const Product = require('../models/Product');
const Supplier = require('../models/Supplier');
const Transaction = require('../models/Transaction');

// @desc    Get all products (with search, filter, sort)
// @route   GET /api/products
// @access  Private
const getProducts = async (req, res) => {
  try {
    const { search, category, sort, lowStock } = req.query;
    let query = {};

    // Filter by Category
    if (category && category !== 'All') {
      query.category = category;
    }

    // Filter by Search Query (Name or Product ID)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { productId: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by Low Stock
    if (lowStock === 'true') {
      query.$expr = { $lte: ['$quantity', '$minStockThreshold'] };
    }

    // Setup Sorting
    let sortOptions = {};
    if (sort) {
      const [field, order] = sort.split(':');
      sortOptions[field] = order === 'desc' ? -1 : 1;
    } else {
      sortOptions['createdAt'] = -1; // Default sort
    }

    const products = await Product.find(query)
      .populate('supplier', 'name contactPerson')
      .sort(sortOptions);

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Private
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('supplier', 'name contactPerson phone email address');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private
const createProduct = async (req, res) => {
  try {
    const { productId, name, category, quantity, unitPrice, minStockThreshold, supplierId } = req.body;

    if (!name || !category || !unitPrice || !supplierId) {
      return res.status(400).json({ message: 'Please add all required fields' });
    }

    // Verify supplier exists
    const supplierExists = await Supplier.findById(supplierId);
    if (!supplierExists) {
      return res.status(400).json({ message: 'Associated supplier not found' });
    }

    // Generate product ID if not provided
    let finalProductId = productId;
    if (!finalProductId) {
      const count = await Product.countDocuments({});
      finalProductId = `PRD-${1000 + count + 1}`;
    }

    // Check if Product ID already exists
    const idExists = await Product.findOne({ productId: finalProductId });
    if (idExists) {
      return res.status(400).json({ message: 'Product ID already exists. Please choose a unique ID.' });
    }

    const product = await Product.create({
      productId: finalProductId,
      name,
      category,
      quantity: quantity || 0,
      unitPrice,
      minStockThreshold: minStockThreshold || 10,
      supplier: supplierId,
    });

    // Create a transaction log if product was initialized with quantity > 0
    if (quantity && quantity > 0) {
      await Transaction.create({
        product: product._id,
        type: 'Stock In',
        quantity: quantity,
        reference: 'Initial Stock Setup',
        performedBy: req.user._id,
      });
    }

    const populatedProduct = await Product.findById(product._id).populate('supplier', 'name');
    res.status(201).json(populatedProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
const updateProduct = async (req, res) => {
  try {
    const { name, category, unitPrice, minStockThreshold, supplierId } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (supplierId) {
      const supplierExists = await Supplier.findById(supplierId);
      if (!supplierExists) {
        return res.status(400).json({ message: 'Associated supplier not found' });
      }
    }

    product.name = name || product.name;
    product.category = category || product.category;
    product.unitPrice = unitPrice !== undefined ? unitPrice : product.unitPrice;
    product.minStockThreshold = minStockThreshold !== undefined ? minStockThreshold : product.minStockThreshold;
    product.supplier = supplierId || product.supplier;

    const updatedProduct = await product.save();
    const populatedProduct = await Product.findById(updatedProduct._id).populate('supplier', 'name');

    res.status(200).json(populatedProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Admin Only)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Delete associated transactions
    await Transaction.deleteMany({ product: req.params.id });

    await product.deleteOne();
    res.status(200).json({ id: req.params.id, message: 'Product and transaction history deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
