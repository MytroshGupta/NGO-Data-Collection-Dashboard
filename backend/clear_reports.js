const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/mern-othon')
  .then(async () => {
    await mongoose.connection.db.dropCollection('reports').catch(() => console.log('No reports collection found'));
    console.log('Reports collection dropped successfully');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
