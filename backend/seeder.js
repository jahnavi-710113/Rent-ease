
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const Product = require('./models/Product');
const User = require('./models/User');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Sample products
const products = [
  {
    name: 'Napster Queen Bed',
    category: 'Furniture',
    subCategory: 'Bed',
    image: 'https://images.rentomojo.com/public/images/products/queen-bed.jpg',
    securityDeposit: 1200,
    tenurePricing: [
      { months: 3, monthlyRent: 899 },
      { months: 12, monthlyRent: 649 },
      { months: 24, monthlyRent: 599 },
      { months: 36, monthlyRent: 577 },
    ],
    stock: 15,
  },
  {
    name: 'Comfy 3-Seater Sofa',
    category: 'Furniture',
    subCategory: 'Sofa',
    image: 'https://images.rentomojo.com/public/images/products/sofa.jpg',
    securityDeposit: 1500,
    tenurePricing: [
      { months: 3, monthlyRent: 1099 },
      { months: 12, monthlyRent: 799 },
      { months: 36, monthlyRent: 699 },
    ],
    stock: 10,
  },
  {
    name: 'Samsung 190L Single Door Fridge',
    category: 'Appliances',
    subCategory: 'Fridge',
    image: 'https://images.rentomojo.com/public/images/products/fridge.jpg',
    securityDeposit: 1000,
    tenurePricing: [
      { months: 3, monthlyRent: 899 },
      { months: 12, monthlyRent: 624 },
      { months: 36, monthlyRent: 524 },
    ],
    stock: 20,
  },
  {
    name: 'LG 6kg Semi-Automatic Washing Machine',
    category: 'Appliances',
    subCategory: 'Washing Machine',
    image: 'https://images.rentomojo.com/public/images/products/washing-machine.jpg',
    securityDeposit: 800,
    tenurePricing: [
      { months: 3, monthlyRent: 699 },
      { months: 12, monthlyRent: 499 },
      { months: 36, monthlyRent: 392 },
    ],
    stock: 18,
  },
  {
    name: 'Mi 43-inch 4K Smart TV',
    category: 'Appliances',
    subCategory: 'TV',
    image: 'https://images.rentomojo.com/public/images/products/tv.jpg',
    securityDeposit: 2000,
    tenurePricing: [
      { months: 3, monthlyRent: 1499 },
      { months: 12, monthlyRent: 1099 },
      { months: 36, monthlyRent: 899 },
    ],
    stock: 8,
  },
];

// Seed database
const seedDB = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    console.log('Database connected. Starting seeding...');

    // Add or update products without deleting existing records
    for (const product of products) {
      await Product.updateOne(
        { name: product.name },
        { $set: product },
        { upsert: true, runValidators: true }
      );
    }

    console.log('5 sample products added or updated.');

    // Check whether admin already exists
    const adminExists = await User.findOne({
      email: 'admin@rentease.com',
    });

    // Create admin if not already present
    if (!adminExists) {
      await User.create({
        name: 'Admin',
        email: 'admin@rentease.com',
        password: 'admin123',
        role: 'admin',
      });

      console.log('Admin account created.');
    } else {
      console.log('Admin account already exists.');
    }

    console.log('Database seeded successfully!');

  } catch (error) {
    console.error('Database seeding failed:', error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
  }
};

// Execute seeder
seedDB();
