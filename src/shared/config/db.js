const mongoose = require('mongoose');

// Index creation is a deliberate, reviewed operation (see sharedBankIndexes.js and the production runbook), never a side
// effect of booting the app against a shared database: an index whose options differ from the live one raises
// IndexKeySpecsConflict (86) and would otherwise crash startup. Opt in explicitly with MONGOOSE_AUTO_INDEX=true
// (e.g. for a disposable local database). Tests do not use this connector and keep their own index setup.
const AUTO_INDEX = process.env.MONGOOSE_AUTO_INDEX === 'true';
mongoose.set('autoIndex', AUTO_INDEX);

const connectDB = async () => {
  const maxRetries = 5;
  let retries = 0;

  while (retries < maxRetries) {
    try {
      const conn = await mongoose.connect(process.env.MONGODB_URI, {
        dbName: process.env.DB_NAME || 'college-coding-platform',
        autoIndex: AUTO_INDEX,
        maxPoolSize: 50,
        minPoolSize: 2,
        socketTimeoutMS: 45000,
        serverSelectionTimeoutMS: 30000,
      });
      console.log(`✅ MongoDB connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      retries += 1;
      console.error(`❌ MongoDB connection attempt ${retries} failed: ${error.message}`);
      if (retries === maxRetries) {
        console.error('💥 Max retries reached. Exiting process.');
        process.exit(1);
      }
      // Wait before retry (exponential backoff)
      await new Promise((res) => setTimeout(res, 1000 * retries));
    }
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected');
});

module.exports = connectDB;
