const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  workerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  workerName: {
    type: String,
    required: true
  },
  beneficiaries: [{
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, required: true },
    phone: { type: String, required: true },
    bankName: { type: String, required: true },
    accountNumber: { type: String, required: true },
    ifscCode: { type: String, required: true },
    paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' }
  }],
  state: {
    type: String,
    required: [true, 'Please provide state']
  },
  district: {
    type: String,
    required: [true, 'Please provide district']
  },
  village: {
    type: String,
    required: [true, 'Please provide village/region']
  },
  activityType: {
    type: String,
    enum: [
      'Farmer Training',
      'Medical Camp',
      'Awareness Program',
      'Food Distribution',
      'Education Program'
    ],
    required: [true, 'Please select an activity type']
  },
  beneficiariesCount: {
    type: Number,
    required: [true, 'Please provide beneficiary count']
  },
  issue: {
    type: String,
    enum: [
      'Water shortage',
      'Transport issue',
      'Low attendance',
      'Health issue',
      'Other'
    ],
    required: [true, 'Please select an issue']
  },
  description: {
    type: String,
    required: [true, 'Please provide a description']
  },
  image: {
    type: String, // Store URL or base64
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
