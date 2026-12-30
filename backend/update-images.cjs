const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const updates = [
  {
    nameMatch: 'Napster Queen Bed',
    image: 'https://images.pexels.com/photos/164595/pexels-photo-164595.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    nameMatch: 'Comfy 3-Seater Sofa',
    image: 'https://images.pexels.com/photos/276583/pexels-photo-276583.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    nameMatch: 'Samsung 190L Single Door Fridge',
    image: 'https://images.pexels.com/photos/699608/pexels-photo-699608.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    nameMatch: 'LG 6kg Semi-Automatic Washing Machine',
    image: 'https://images.pexels.com/photos/5591663/pexels-photo-5591663.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    nameMatch: 'Mi 43-inch 4K Smart TV',
    image: 'https://images.pexels.com/photos/6976094/pexels-photo-6976094.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
];

const run = async () => {
  try {
    for (const item of updates) {
      const res = await Product.updateOne(
        { name: { $regex: item.nameMatch.split(' ')[0], $options: 'i' } },
        { $set: { image: item.image } }
      );
      console.log(item.nameMatch, '→ matched:', res.matchedCount, 'modified:', res.modifiedCount);
    }
    console.log('All product images updated!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

run();