const Report = require('../models/Report');

// @desc    Create new report
// @route   POST /api/reports/create
// @access  Private (Field Worker)
const createReport = async (req, res) => {
  try {
    const reportData = {
      ...req.body,
      workerId: req.user._id,
      workerName: req.user.name
    };

    const report = await Report.create(reportData);

    res.status(201).json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get all reports
// @route   GET /api/reports/all
// @access  Private (Admin)
const getAllReports = async (req, res) => {
  try {
    const query = {};
    
    // Add filtering based on query params if they exist
    if (req.query.region) query.village = req.query.region;
    if (req.query.activityType) query.activityType = req.query.activityType;

    const reports = await Report.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged in worker's reports
// @route   GET /api/reports/my
// @access  Private (Field Worker)
const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({ workerId: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a report
// @route   DELETE /api/reports/:id
// @access  Private
const deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    // Make sure user owns report or is admin
    if (report.workerId.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this report' });
    }

    await report.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createReport,
  getAllReports,
  getMyReports,
  deleteReport
};
