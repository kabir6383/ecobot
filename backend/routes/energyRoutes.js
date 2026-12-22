const express = require('express');
const router = express.Router();
const predictionService = require('../services/predictionService');
const dataset = require('../data/historicalDataset');

/**
 * @route   GET /api/energy/dashboard
 * @desc    Get complete energy dashboard metrics (Current vs Prev month, hourly, breakdown, predictions)
 * @access  Public / Microservice API
 */
router.get('/dashboard', (req, res) => {
  try {
    const summary = predictionService.getDashboardSummary();
    const dailyComparison = predictionService.getDailyComparison();

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      summary,
      dailyComparison,
      billingHistory: dataset.billingHistory || []
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route   GET /api/energy/billing-history
 * @desc    Get complete 24-cycle billing history parsed from dataset.xlsx
 * @access  Public / Microservice API
 */
router.get('/billing-history', (req, res) => {
  res.json({
    success: true,
    billingHistory: dataset.billingHistory || []
  });
});

/**
 * @route   GET /api/energy/predictions
 * @desc    Get AI predictive energy forecast for upcoming days
 * @access  Public / Microservice API
 */
router.get('/predictions', (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const tempOffset = parseFloat(req.query.tempOffset) || 0;
    const hvacOpt = parseFloat(req.query.hvacOpt) || 0;

    const prediction = predictionService.predictEnergyConsumption(days, tempOffset, hvacOpt);

    res.json({
      success: true,
      prediction
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route   POST /api/energy/simulate
 * @desc    Simulate custom energy-saving scenario and return projected ROI & kWh savings
 * @access  Public / Microservice API
 */
router.post('/simulate', (req, res) => {
  try {
    const { thermostatAdjustDegrees, shiftEVCharging, upgradeLEDs } = req.body;
    const result = predictionService.simulateScenario({
      thermostatAdjustDegrees: parseFloat(thermostatAdjustDegrees) || 0,
      shiftEVCharging: Boolean(shiftEVCharging),
      upgradeLEDs: Boolean(upgradeLEDs)
    });

    res.json({
      success: true,
      simulation: result
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * @route   GET /api/energy/recommendations
 * @desc    Get list of AI energy saving tips and recommendations
 * @access  Public / Microservice API
 */
router.get('/recommendations', (req, res) => {
  res.json({
    success: true,
    recommendations: dataset.recommendations
  });
});

/**
 * @route   GET /api/energy/dataset
 * @desc    Get raw historical dataset for microservice integration
 * @access  Public / Microservice API
 */
router.get('/dataset', (req, res) => {
  res.json({
    success: true,
    dataset
  });
});

module.exports = router;
