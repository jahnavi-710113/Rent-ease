const dns = require('dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);
if (dns.promises && dns.promises.setServers) {
  dns.promises.setServers(['1.1.1.1', '8.8.8.8']);
}

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
  } catch (err) {
    console.error('MongoDB Error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
