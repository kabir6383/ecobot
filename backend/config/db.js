const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecobot';
  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000 // Fast fail to fallback mode if local mongo isn't up
    });
    isConnected = true;
    console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host}`);
  } catch (error) {
    isConnected = false;
    console.warn(`[MongoDB] Connection skipped or offline (${error.message}). Running EcoBot microservice in High-Performance In-Memory Store mode.`);
  }
};

const getStatus = () => isConnected;

module.exports = { connectDB, getStatus };
