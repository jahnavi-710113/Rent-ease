const dns = require('dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);
if (dns.promises && dns.promises.setServers) {
  dns.promises.setServers(['1.1.1.1', '8.8.8.8']);
}

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const IMG = {
  bed: 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=800',
  sofa: 'https://images.pexels.com/photos/276583/pexels-photo-276583.jpeg?auto=compress&cs=tinysrgb&w=800',
  chair: 'https://images.pexels.com/photos/276651/pexels-photo-276651.jpeg?auto=compress&cs=tinysrgb&w=800',
  table: 'https://images.pexels.com/photos/245208/pexels-photo-245208.jpeg?auto=compress&cs=tinysrgb&w=800',
  dining: 'https://images.pexels.com/photos/1395967/pexels-photo-1395967.jpeg?auto=compress&cs=tinysrgb&w=800',
  wardrobe: 'https://images.pexels.com/photos/1350789/pexels-photo-1350789.jpeg?auto=compress&cs=tinysrgb&w=800',
  coffee: 'https://images.pexels.com/photos/276724/pexels-photo-276724.jpeg?auto=compress&cs=tinysrgb&w=800',
  bookshelf: 'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=800',
  mattress: 'https://images.pexels.com/photos/1454806/pexels-photo-1454806.jpeg?auto=compress&cs=tinysrgb&w=800',
  tvunit: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800',
  fridge: 'https://images.pexels.com/photos/699608/pexels-photo-699608.jpeg?auto=compress&cs=tinysrgb&w=800',
  washer: 'https://images.pexels.com/photos/5591663/pexels-photo-5591663.jpeg?auto=compress&cs=tinysrgb&w=800',
  tv: 'https://images.pexels.com/photos/6976094/pexels-photo-6976094.jpeg?auto=compress&cs=tinysrgb&w=800',
  ac: 'https://images.pexels.com/photos/4006668/pexels-photo-4006668.jpeg?auto=compress&cs=tinysrgb&w=800',
  microwave: 'https://images.pexels.com/photos/4686957/pexels-photo-4686957.jpeg?auto=compress&cs=tinysrgb&w=800',
  purifier: 'https://images.pexels.com/photos/416528/pexels-photo-416528.jpeg?auto=compress&cs=tinysrgb&w=800',
  kitchen: 'https://images.pexels.com/photos/4109743/pexels-photo-4109743.jpeg?auto=compress&cs=tinysrgb&w=800',
  fan: 'https://images.pexels.com/photos/5824901/pexels-photo-5824901.jpeg?auto=compress&cs=tinysrgb&w=800',
};

const plans = (m3, m12, m36) => [
  { months: 3, monthlyRent: m3 },
  { months: 12, monthlyRent: m12 },
  { months: 36, monthlyRent: m36 },
];

const rawProducts = [
  { name: 'Napster Queen Bed', category: 'Furniture', subCategory: 'Bed', image: IMG.bed, securityDeposit: 1200, tenurePricing: plans(899, 649, 577), stock: 15 },
  { name: 'Wooden King Size Bed', category: 'Furniture', subCategory: 'Bed', image: IMG.bed, securityDeposit: 1500, tenurePricing: plans(1199, 899, 799), stock: 10 },
  { name: 'Comfy 3-Seater Sofa', category: 'Furniture', subCategory: 'Sofa', image: IMG.sofa, securityDeposit: 1500, tenurePricing: plans(1099, 799, 699), stock: 10 },
  { name: 'L-Shape Corner Sofa', category: 'Furniture', subCategory: 'Sofa', image: IMG.sofa, securityDeposit: 2000, tenurePricing: plans(1499, 1199, 999), stock: 6 },
  { name: 'Single Seater Lounge Chair', category: 'Furniture', subCategory: 'Chair', image: IMG.chair, securityDeposit: 600, tenurePricing: plans(499, 349, 299), stock: 20 },
  { name: 'Recliner Sofa Chair', category: 'Furniture', subCategory: 'Chair', image: IMG.chair, securityDeposit: 900, tenurePricing: plans(799, 599, 499), stock: 8 },
  { name: 'Study Table with Drawer', category: 'Furniture', subCategory: 'Table', image: IMG.table, securityDeposit: 700, tenurePricing: plans(599, 449, 399), stock: 18 },
  { name: '6-Seater Dining Table', category: 'Furniture', subCategory: 'Dining Table', image: IMG.dining, securityDeposit: 1800, tenurePricing: plans(1399, 999, 899), stock: 7 },
  { name: 'Coffee Table Glass Top', category: 'Furniture', subCategory: 'Table', image: IMG.coffee, securityDeposit: 500, tenurePricing: plans(399, 299, 249), stock: 22 },
  { name: '2-Door Wooden Wardrobe', category: 'Furniture', subCategory: 'Wardrobe', image: IMG.wardrobe, securityDeposit: 1300, tenurePricing: plans(999, 749, 649), stock: 9 },
  { name: '3-Door Steel Wardrobe', category: 'Furniture', subCategory: 'Wardrobe', image: IMG.wardrobe, securityDeposit: 1500, tenurePricing: plans(1199, 899, 799), stock: 7 },
  { name: 'Bookshelf 5-Tier', category: 'Furniture', subCategory: 'Bookshelf', image: IMG.bookshelf, securityDeposit: 600, tenurePricing: plans(499, 349, 299), stock: 15 },
  { name: 'Orthopedic Mattress', category: 'Furniture', subCategory: 'Mattress', image: IMG.mattress, securityDeposit: 800, tenurePricing: plans(699, 499, 429), stock: 14 },
  { name: 'Shoe Rack 4-Tier', category: 'Furniture', subCategory: 'Storage', image: IMG.wardrobe, securityDeposit: 400, tenurePricing: plans(349, 249, 199), stock: 25 },
  { name: 'TV Unit Wall Mount', category: 'Furniture', subCategory: 'TV Unit', image: IMG.tvunit, securityDeposit: 700, tenurePricing: plans(599, 449, 399), stock: 12 },
  { name: 'Samsung 190L Single Door Fridge', category: 'Appliances', subCategory: 'Fridge', image: IMG.fridge, securityDeposit: 1000, tenurePricing: plans(899, 624, 524), stock: 20 },
  { name: 'LG 260L Double Door Fridge', category: 'Appliances', subCategory: 'Fridge', image: IMG.fridge, securityDeposit: 1400, tenurePricing: plans(1199, 899, 749), stock: 12 },
  { name: 'LG 6kg Semi-Automatic Washing Machine', category: 'Appliances', subCategory: 'Washing Machine', image: IMG.washer, securityDeposit: 800, tenurePricing: plans(699, 499, 392), stock: 18 },
  { name: 'Samsung 7kg Fully Automatic Washing Machine', category: 'Appliances', subCategory: 'Washing Machine', image: IMG.washer, securityDeposit: 1100, tenurePricing: plans(999, 749, 649), stock: 10 },
  { name: 'Mi 43-inch 4K Smart TV', category: 'Appliances', subCategory: 'TV', image: IMG.tv, securityDeposit: 2000, tenurePricing: plans(1499, 1099, 899), stock: 8 },
  { name: 'Sony 55-inch LED TV', category: 'Appliances', subCategory: 'TV', image: IMG.tv, securityDeposit: 2800, tenurePricing: plans(2199, 1699, 1399), stock: 5 },
  { name: 'Voltas 1.5 Ton Split AC', category: 'Appliances', subCategory: 'AC', image: IMG.ac, securityDeposit: 2200, tenurePricing: plans(1799, 1399, 1199), stock: 9 },
  { name: 'Daikin 1 Ton Inverter AC', category: 'Appliances', subCategory: 'AC', image: IMG.ac, securityDeposit: 2000, tenurePricing: plans(1599, 1249, 1049), stock: 8 },
  { name: 'IFB 25L Convection Microwave', category: 'Appliances', subCategory: 'Microwave', image: IMG.microwave, securityDeposit: 900, tenurePricing: plans(799, 599, 499), stock: 11 },
  { name: 'Kent RO Water Purifier', category: 'Appliances', subCategory: 'Water Purifier', image: IMG.purifier, securityDeposit: 800, tenurePricing: plans(699, 499, 399), stock: 16 },
  { name: 'Philips Air Fryer', category: 'Appliances', subCategory: 'Kitchen Appliance', image: IMG.kitchen, securityDeposit: 500, tenurePricing: plans(499, 349, 299), stock: 20 },
  { name: 'Preethi Mixer Grinder', category: 'Appliances', subCategory: 'Kitchen Appliance', image: IMG.kitchen, securityDeposit: 400, tenurePricing: plans(399, 299, 249), stock: 25 },
  { name: 'Havells Ceiling Fan', category: 'Appliances', subCategory: 'Fan', image: IMG.fan, securityDeposit: 300, tenurePricing: plans(299, 199, 169), stock: 30 },
];

const products = rawProducts.map((p) => ({
  ...p,
  description: p.description || 'Premium quality product for your home.',
}));

const run = async () => {
  try {
    const ops = products.map((p) => ({
      updateOne: {
        filter: { name: p.name },
        update: { $set: p },
        upsert: true,
      },
    }));
    const res = await Product.bulkWrite(ops);
    console.log('Products upserted:', res.upsertedCount, 'modified:', res.modifiedCount);

    const admin = await User.findOne({ email: 'admin@rentease.com' });
    if (!admin) {
      await User.create({
        name: 'Admin',
        email: 'admin@rentease.com',
        password: 'admin123',
        role: 'admin',
      });
      console.log('Admin created: admin@rentease.com / admin123');
    }
    console.log('Done! Total products in DB:', await Product.countDocuments());
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

run();
