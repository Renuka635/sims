const Transaction = require('../models/Transaction');
const Product = require('../models/Product');

// @desc    Get transaction logs
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({})
      .populate('product', 'name productId category')
      .populate('performedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a stock transaction (Stock In, Stock Out, Update Quantity)
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res) => {
  try {
    const { productId, type, quantity, reference } = req.body;

    if (!productId || !type || quantity === undefined) {
      return res.status(400).json({ message: 'Please provide product ID, transaction type, and quantity' });
    }

    if (!['Stock In', 'Stock Out', 'Update'].includes(type)) {
      return res.status(400).json({ message: 'Invalid transaction type' });
    }

    const qtyNum = Number(quantity);
    if (isNaN(qtyNum) || (type !== 'Update' && qtyNum <= 0)) {
      return res.status(400).json({ message: 'Quantity must be a positive number for Stock In/Out' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    let previousQuantity = product.quantity;
    let newQuantity = product.quantity;

    if (type === 'Stock In') {
      newQuantity += qtyNum;
    } else if (type === 'Stock Out') {
      if (product.quantity < qtyNum) {
        return res.status(400).json({
          message: `Insufficient stock. Current stock is ${product.quantity}, but requested to stock out ${qtyNum}.`,
        });
      }
      newQuantity -= qtyNum;
    } else if (type === 'Update') {
      if (qtyNum < 0) {
        return res.status(400).json({ message: 'Quantity cannot be negative' });
      }
      newQuantity = qtyNum;
    }

    // Save transaction
    const transaction = await Transaction.create({
      product: productId,
      type,
      quantity: type === 'Update' ? newQuantity - previousQuantity : qtyNum, // store delta or stored absolute. Let's store the action quantity (e.g. qtyNum).
      reference: reference || `Manual adjustment of stock to ${newQuantity}`,
      performedBy: req.user._id,
    });

    // Update Product Stock
    product.quantity = newQuantity;
    await product.save();

    const populatedTransaction = await Transaction.findById(transaction._id)
      .populate('product', 'name productId category quantity unitPrice')
      .populate('performedBy', 'name');

    res.status(201).json(populatedTransaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getTransactions,
  createTransaction,
};
