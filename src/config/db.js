const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connString = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/flashtracker';
    
    // Mask username and password in the connection string to protect secrets in logs
    const maskedConnString = connString.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
    console.log(`Attempting to connect to MongoDB: ${maskedConnString}`);
    
    const conn = await mongoose.connect(connString);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = { connectDB };
