/**
 * EcoBot Prediction & Analytics Engine with TNEB 2026 Standard Tariff Method
 * Provides energy forecasting algorithms, trend calculation, and scenario simulations.
 */

const dataset = require('../data/historicalDataset');
const { calculateTNEBBill } = require('./tnebTariffService');

const getDashboardSummary = () => {
  const current = dataset.summary.currentMonthTotalKWh;
  const previous = dataset.summary.previousMonthTotalKWh;
  const predicted = dataset.summary.predictedNextMonthKWh;
  const diffKWh = current - previous;
  const diffPercent = ((diffKWh / previous) * 100).toFixed(2);

  // Exact TNEB 2026 bill calculation
  const currentTNEBBill = calculateTNEBBill(current).totalBillRs;
  const previousTNEBBill = calculateTNEBBill(previous).totalBillRs;
  const predictedTNEBBill = calculateTNEBBill(predicted).totalBillRs;

  const costSavings = Math.max(0, previousTNEBBill - currentTNEBBill);

  return {
    ...dataset.summary,
    currentMonthCost: currentTNEBBill,
    previousMonthCost: previousTNEBBill,
    predictedNextMonthCost: predictedTNEBBill,
    diffKWh: +diffKWh.toFixed(1),
    diffPercent: +diffPercent,
    statusTrend: diffKWh <= 0 ? 'improving' : 'increasing',
    monthlyCostSavings: costSavings,
    tnebSlabInfo: calculateTNEBBill(current),
    applianceBreakdown: dataset.applianceBreakdown,
    hourlyProfile: dataset.hourlyProfile,
    recommendations: dataset.recommendations
  };
};

const getDailyComparison = () => {
  return dataset.dailyData;
};

// Predict future energy consumption and TNEB bill
const predictEnergyConsumption = (daysAhead = 30, tempOffset = 0, hvacOptimizationLevel = 0) => {
  const baseKWhPerDay = (dataset.summary.currentMonthTotalKWh / 30);
  let totalPredictedKWh = 0;
  const results = [];

  for (let i = 1; i <= daysAhead; i++) {
    const tempImpact = (tempOffset * 0.8);
    const optReduction = (baseKWhPerDay * (hvacOptimizationLevel * 0.05));
    const dailyKWh = Math.max(8.0, +(baseKWhPerDay + tempImpact - optReduction + Math.sin(i * 0.4) * 1.2).toFixed(1));

    totalPredictedKWh += dailyKWh;
    results.push({
      day: `Day ${i}`,
      predictedKWh: dailyKWh,
      estimatedCost: +(dailyKWh * 2.35).toFixed(2)
    });
  }

  // Calculate 2-month bi-monthly projected Units and TNEB Bill
  const biMonthlyUnits = totalPredictedKWh * 2;
  const estimatedTNEBBill = calculateTNEBBill(biMonthlyUnits).totalBillRs;
  const totalCO2Kg = +(totalPredictedKWh * 0.4).toFixed(1);

  return {
    daysForecasted: daysAhead,
    totalPredictedKWh: +totalPredictedKWh.toFixed(1),
    estimatedTotalCost: estimatedTNEBBill,
    totalCO2Kg,
    forecast: results
  };
};

// Simulate energy reduction scenario with TNEB 2026 Slab Calculation
const simulateScenario = ({ thermostatAdjustDegrees = 0, shiftEVCharging = false, upgradeLEDs = false }) => {
  const originalKWh = dataset.summary.currentMonthTotalKWh;
  let savingsKWh = 0;
  const actionsTaken = [];

  if (thermostatAdjustDegrees > 0) {
    const hvacSavings = (originalKWh * 0.44) * (thermostatAdjustDegrees * 0.07);
    savingsKWh += hvacSavings || 18.0;
    actionsTaken.push(`Adjusted AC temperature by +${thermostatAdjustDegrees}°C`);
  }

  if (shiftEVCharging) {
    savingsKWh += 12.0;
    actionsTaken.push('Shifted EV charging to night off-peak hours');
  }

  if (upgradeLEDs) {
    savingsKWh += 14.0;
    actionsTaken.push('Upgraded old lighting to 9W smart LEDs');
  }

  const newTotalKWh = Math.max(100, +(originalKWh - savingsKWh).toFixed(1));
  const totalSavingsKWh = +(originalKWh - newTotalKWh).toFixed(1);

  const originalTNEBBill = calculateTNEBBill(originalKWh).totalBillRs;
  const newTNEBBill = calculateTNEBBill(newTotalKWh).totalBillRs;
  const costSavingsDollars = Math.max(0, originalTNEBBill - newTNEBBill);
  const co2ReductionKg = +(totalSavingsKWh * 0.4).toFixed(1);

  return {
    originalKWh,
    newTotalKWh,
    totalSavingsKWh,
    costSavingsDollars,
    originalTNEBBill,
    newTNEBBill,
    co2ReductionKg,
    percentageSaved: +((totalSavingsKWh / originalKWh) * 100).toFixed(1),
    actionsTaken
  };
};

module.exports = {
  getDashboardSummary,
  getDailyComparison,
  predictEnergyConsumption,
  simulateScenario
};
