const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Supplier = require('./src/models/Supplier');
const Product = require('./src/models/Product');
const Transaction = require('./src/models/Transaction');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/sims');
    console.log('MongoDB connected for seeding...');


    // Clear existing data
    await User.deleteMany({});
    await Supplier.deleteMany({});
    await Product.deleteMany({});
    await Transaction.deleteMany({});
    console.log('Cleaned existing collections.');

    // 1. Create Users
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const admin = await User.create({
      name: 'Sarah Connor',
      email: 'admin@sims.com',
      password: 'password123', // Will be hashed by pre-save hook
      role: 'Admin',
    });

    const manager = await User.create({
      name: 'John Doe',
      email: 'manager@sims.com',
      password: 'password123', // Will be hashed by pre-save hook
      role: 'Inventory Manager',
    });

    console.log('Seeded Users: admin@sims.com, manager@sims.com (pw: password123)');

    // 2. Create Suppliers
    const suppliers = await Supplier.create([
      {
        name: 'Apex Electronics Inc.',
        contactPerson: 'Alice Vance',
        phone: '+1-555-0199',
        email: 'alice@apexelectronics.com',
        address: '742 Evergreen Terrace, Springfield',
      },
      {
        name: 'Summit Industrial Supply',
        contactPerson: 'Marcus Vance',
        phone: '+1-555-0144',
        email: 'marcus@summitindustrial.com',
        address: '404 Industrial Parkway, Sector 7G',
      },
      {
        name: 'Vanguard Biopharma Ltd.',
        contactPerson: 'Dr. Evelyn Foster',
        phone: '+1-555-0188',
        email: 'evelyn@vanguardbio.com',
        address: '101 BioTech Way, Cambridge',
      },
      {
        name: 'Global Packaging Solutions',
        contactPerson: 'Frank Castle',
        phone: '+1-555-0167',
        email: 'frank@globalpack.com',
        address: '22 Jump Street, New York',
      },
    ]);

    console.log('Seeded 4 Suppliers.');

    // 3. Create Products
    const products = await Product.create([
      {
        productId: 'PRD-1001',
        name: 'STM32 Microcontroller Core Board',
        category: 'Electronics',
        quantity: 120,
        unitPrice: 15.50,
        minStockThreshold: 30,
        supplier: suppliers[0]._id,
      },
      {
        productId: 'PRD-1002',
        name: 'RGB TFT Display Module 3.5"',
        category: 'Electronics',
        quantity: 8,
        unitPrice: 24.99,
        minStockThreshold: 20, // Low Stock Alert
        supplier: suppliers[0]._id,
      },
      {
        productId: 'PRD-1003',
        name: '12V DC Brushless Cooling Fan',
        category: 'Electronics',
        quantity: 45,
        unitPrice: 4.25,
        minStockThreshold: 15,
        supplier: suppliers[0]._id,
      },
      {
        productId: 'PRD-1004',
        name: 'Pneumatic Control Valve 1/4"',
        category: 'Mechanical',
        quantity: 4,
        unitPrice: 85.00,
        minStockThreshold: 10, // Low Stock Alert
        supplier: suppliers[1]._id,
      },
      {
        productId: 'PRD-1005',
        name: 'High-Tensile Steel Bolts M8 (Pack 100)',
        category: 'Mechanical',
        quantity: 250,
        unitPrice: 18.75,
        minStockThreshold: 50,
        supplier: suppliers[1]._id,
      },
      {
        productId: 'PRD-1006',
        name: 'Nitrile Exam Gloves (Box of 100)',
        category: 'Safety & PPE',
        quantity: 350,
        unitPrice: 12.99,
        minStockThreshold: 60,
        supplier: suppliers[2]._id,
      },
      {
        productId: 'PRD-1007',
        name: 'N95 Particulate Respirator Mask',
        category: 'Safety & PPE',
        quantity: 15,
        unitPrice: 2.50,
        minStockThreshold: 100, // Low Stock Alert
        supplier: suppliers[2]._id,
      },
      {
        productId: 'PRD-1008',
        name: 'Double-Walled Shipping Box 12x12x12"',
        category: 'Packaging',
        quantity: 600,
        unitPrice: 1.10,
        minStockThreshold: 150,
        supplier: suppliers[3]._id,
      },
      {
        productId: 'PRD-1009',
        name: 'Heavy Duty Packaging Tape 3-Pack',
        category: 'Packaging',
        quantity: 45,
        unitPrice: 8.50,
        minStockThreshold: 50, // Low Stock Alert
        supplier: suppliers[3]._id,
      },
    ]);

    console.log('Seeded 9 Products.');

    // Helper to generate transaction timestamps in the past
    const getPastDate = (monthsAgo, day) => {
      const date = new Date();
      date.setMonth(date.getMonth() - monthsAgo);
      date.setDate(day);
      return date;
    };

    // 4. Create Transactions (over last 6 months to make charts look great)
    const transactions = [
      // 5 months ago
      {
        product: products[0]._id, // STM32
        type: 'Stock In',
        quantity: 200,
        reference: 'PO-2026-001',
        performedBy: admin._id,
        createdAt: getPastDate(5, 10),
      },
      {
        product: products[0]._id, // STM32
        type: 'Stock Out',
        quantity: 50,
        reference: 'WO-2026-002',
        performedBy: manager._id,
        createdAt: getPastDate(5, 20),
      },
      {
        product: products[3]._id, // Control Valve
        type: 'Stock In',
        quantity: 15,
        reference: 'PO-2026-003',
        performedBy: admin._id,
        createdAt: getPastDate(5, 25),
      },
      // 4 months ago
      {
        product: products[0]._id, // STM32
        type: 'Stock Out',
        quantity: 30,
        reference: 'WO-2026-009',
        performedBy: manager._id,
        createdAt: getPastDate(4, 5),
      },
      {
        product: products[5]._id, // Nitrile Gloves
        type: 'Stock In',
        quantity: 400,
        reference: 'PO-2026-004',
        performedBy: admin._id,
        createdAt: getPastDate(4, 12),
      },
      {
        product: products[7]._id, // Shipping Box
        type: 'Stock In',
        quantity: 800,
        reference: 'PO-2026-005',
        performedBy: admin._id,
        createdAt: getPastDate(4, 18),
      },
      // 3 months ago
      {
        product: products[1]._id, // RGB Display
        type: 'Stock In',
        quantity: 50,
        reference: 'PO-2026-006',
        performedBy: admin._id,
        createdAt: getPastDate(3, 8),
      },
      {
        product: products[1]._id, // RGB Display
        type: 'Stock Out',
        quantity: 30,
        reference: 'WO-2026-015',
        performedBy: manager._id,
        createdAt: getPastDate(3, 15),
      },
      {
        product: products[5]._id, // Gloves
        type: 'Stock Out',
        quantity: 100,
        reference: 'WO-2026-016',
        performedBy: manager._id,
        createdAt: getPastDate(3, 22),
      },
      // 2 months ago
      {
        product: products[7]._id, // Boxes
        type: 'Stock Out',
        quantity: 200,
        reference: 'Shipment-Batch A',
        performedBy: manager._id,
        createdAt: getPastDate(2, 5),
      },
      {
        product: products[0]._id, // STM32
        type: 'Stock Out',
        quantity: 40,
        reference: 'WO-2026-022',
        performedBy: manager._id,
        createdAt: getPastDate(2, 14),
      },
      {
        product: products[6]._id, // N95 Masks
        type: 'Stock In',
        quantity: 100,
        reference: 'PO-2026-007',
        performedBy: admin._id,
        createdAt: getPastDate(2, 27),
      },
      // 1 month ago
      {
        product: products[6]._id, // N95 Masks
        type: 'Stock Out',
        quantity: 85,
        reference: 'WO-2026-033',
        performedBy: manager._id,
        createdAt: getPastDate(1, 10),
      },
      {
        product: products[1]._id, // RGB Display
        type: 'Stock Out',
        quantity: 12,
        reference: 'WO-2026-035',
        performedBy: manager._id,
        createdAt: getPastDate(1, 15),
      },
      {
        product: products[3]._id, // Valve
        type: 'Stock Out',
        quantity: 11,
        reference: 'WO-2026-036',
        performedBy: manager._id,
        createdAt: getPastDate(1, 28),
      },
      // Current Month
      {
        product: products[0]._id, // STM32
        type: 'Stock In',
        quantity: 40,
        reference: 'PO-2026-008',
        performedBy: admin._id,
        createdAt: getPastDate(0, 2),
      },
      {
        product: products[8]._id, // Packaging Tape
        type: 'Stock In',
        quantity: 45,
        reference: 'PO-2026-009',
        performedBy: admin._id,
        createdAt: getPastDate(0, 5),
      },
      {
        product: products[5]._id, // Gloves
        type: 'Stock Out',
        quantity: 50,
        reference: 'WO-2026-042',
        performedBy: manager._id,
        createdAt: getPastDate(0, 9),
      },
    ];

    // Insert transactions and override createdAt dates by directly writing to DB
    for (const txData of transactions) {
      const tx = new Transaction(txData);
      await tx.save();
      // Update the createdAt using mongoose model update to bypass automatic timestamp overwrite
      await Transaction.findByIdAndUpdate(tx._id, { createdAt: txData.createdAt });
    }

    console.log(`Seeded ${transactions.length} Transactions.`);
    console.log('Database seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
