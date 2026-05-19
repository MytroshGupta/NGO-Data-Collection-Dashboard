const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ngo-dashboard';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    const db = mongoose.connection.db;
    const collection = db.collection('users');
    
    // List existing indexes
    const indexes = await collection.indexes();
    console.log('Current indexes:', JSON.stringify(indexes, null, 2));
    
    // Drop the old non-sparse email index
    try {
      await collection.dropIndex('email_1');
      console.log('Dropped old email_1 index successfully');
    } catch (e) {
      console.log('Could not drop email_1 index:', e.message);
    }

    // Let Mongoose recreate it with sparse: true by syncing indexes
    const User = require('./models/User');
    await User.syncIndexes();
    console.log('Indexes synced - new sparse email index created');
    
    // Verify new indexes
    const newIndexes = await collection.indexes();
    console.log('New indexes:', JSON.stringify(newIndexes, null, 2));

    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
