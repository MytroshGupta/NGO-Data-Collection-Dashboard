const Report = require('../models/Report');
const Payment = require('../models/Payment');

// @desc    Get all pending beneficiaries across all reports
// @route   GET /api/payments/pending
// @access  Private/Admin
const getPendingPayments = async (req, res) => {
  try {
    const reports = await Report.find({ 'beneficiaries.paymentStatus': 'Pending' });
    
    let pendingBeneficiaries = [];
    
    reports.forEach(report => {
      report.beneficiaries.forEach(ben => {
        if (ben.paymentStatus === 'Pending') {
          pendingBeneficiaries.push({
            reportId: report._id,
            workerName: report.workerName,
            beneficiaryId: ben._id,
            name: ben.name,
            bankName: ben.bankName,
            accountNumber: ben.accountNumber,
            ifscCode: ben.ifscCode
          });
        }
      });
    });

    res.json({ success: true, data: pendingBeneficiaries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Pay a beneficiary
// @route   POST /api/payments/pay
// @access  Private/Admin
const payBeneficiary = async (req, res) => {
  try {
    const { reportId, beneficiaryId, amount } = req.body;

    const report = await Report.findById(reportId);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const beneficiary = report.beneficiaries.id(beneficiaryId);
    if (!beneficiary) {
      return res.status(404).json({ success: false, message: 'Beneficiary not found' });
    }

    if (beneficiary.paymentStatus === 'Paid') {
      return res.status(400).json({ success: false, message: 'Beneficiary already paid' });
    }

    // 1. Create Payment Record
    const payment = await Payment.create({
      reportId,
      adminId: req.user._id,
      workerName: report.workerName,
      beneficiaryName: beneficiary.name,
      bankName: beneficiary.bankName,
      accountNumber: beneficiary.accountNumber,
      ifscCode: beneficiary.ifscCode,
      amount
    });

    // 2. Update Beneficiary Status
    beneficiary.paymentStatus = 'Paid';
    await report.save();

    res.status(201).json({ success: true, data: payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private/Admin
const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 });
    res.json({ success: true, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPendingPayments,
  payBeneficiary,
  getPaymentHistory
};
