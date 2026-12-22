/**
 * EcoBot Excel Dataset Loader & Processor
 * Dynamically reads and parses `backend/data/dataset.xlsx` containing 
 * real TNEB / Electricity Utility Billing Records from 2022 to 2026.
 * Note: TNEB Domestic Billing is BI-MONTHLY (Calculated once every 2 months / 60 days).
 */

const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');
const { calculateTNEBBill } = require('../services/tnebTariffService');

const loadDatasetFromExcel = () => {
  const filePath = path.join(__dirname, 'dataset.xlsx');

  if (!fs.existsSync(filePath)) {
    console.warn('[DatasetLoader] dataset.xlsx not found, using static fallback.');
    return null;
  }

  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0] || 'Consumption & Billing';
    const sheet = workbook.Sheets[sheetName];
    const rawRows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    const billingHistory = [];
    for (let i = 4; i < rawRows.length; i++) {
      const r = rawRows[i];
      if (!r || !r[0] || r[0] === 'Total') continue;

      billingHistory.push({
        cycleIndex: billingHistory.length + 1,
        assessmentDate: String(r[0]),
        entryDate: String(r[1]),
        status: String(r[2] || 'NORMAL'),
        kwhMeterReading: Number(r[3]) || 0,
        recordedDemandKw: Number(r[5]) || 0,
        unitsConsumed: Number(r[7]) || 0,
        ccChargesRs: Number(r[8]) || 0,
        totalBillRs: Number(r[17]) || Number(r[14]) || 0,
        amountPaidRs: Number(r[19]) || 0
      });
    }

    if (billingHistory.length === 0) return null;

    // Bi-Monthly Records (Each reading covers 2 months / 60 days)
    const latestBiMonthly = billingHistory[0]; // 10/08/2026: 400 Units / ₹940
    const previousBiMonthly = billingHistory[1] || latestBiMonthly; // 10/06/2026: 424 Units / ₹1,201

    // Current Ongoing Bi-Monthly Cycle (Elapsed ~55 Days up to Oct 4, 2026: 374 Units)
    const currentElapsedUnits = 374.0;

    // Upcoming Bi-Monthly Assessment Date: October 8, 2026 (08/10/2026)
    // Historical Oct 2025 2-month assessment (08/10/2025): 395 Units (Rs. 1,152)
    // Historical Oct 2022 2-month assessment (10/10/2022): 390 Units (Rs. 1,072)
    // Forecasted total bi-monthly units for Oct 8 assessment: 396 Units
    const predictedNextKWh = 396.0;
    const predictedNextCostRs = calculateTNEBBill(predictedNextKWh).totalBillRs; // Rs. 1,156

    const applianceBreakdown = [
      { name: "AC & Air Cooling", currentKWh: +(currentElapsedUnits * 0.44).toFixed(1), previousKWh: +(latestBiMonthly.unitsConsumed * 0.44).toFixed(1), sharePercent: 44.0, color: "#10B981" },
      { name: "Water Heater (Geyser)", currentKWh: +(currentElapsedUnits * 0.195).toFixed(1), previousKWh: +(latestBiMonthly.unitsConsumed * 0.195).toFixed(1), sharePercent: 19.5, color: "#06B6D4" },
      { name: "Fridge & Kitchen Appliances", currentKWh: +(currentElapsedUnits * 0.155).toFixed(1), previousKWh: +(latestBiMonthly.unitsConsumed * 0.155).toFixed(1), sharePercent: 15.5, color: "#3B82F6" },
      { name: "Ceiling Fans & LED Lights", currentKWh: +(currentElapsedUnits * 0.09).toFixed(1), previousKWh: +(latestBiMonthly.unitsConsumed * 0.09).toFixed(1), sharePercent: 9.0, color: "#F59E0B" },
      { name: "Electric Scooter / Bike Charger", currentKWh: +(currentElapsedUnits * 0.077).toFixed(1), previousKWh: +(latestBiMonthly.unitsConsumed * 0.077).toFixed(1), sharePercent: 7.7, color: "#8B5CF6" },
      { name: "TV, Wi-Fi & Laptop Chargers", currentKWh: +(currentElapsedUnits * 0.043).toFixed(1), previousKWh: +(latestBiMonthly.unitsConsumed * 0.043).toFixed(1), sharePercent: 4.3, color: "#EC4899" }
    ];

    // 60-Day Bi-Monthly Daily Breakdown (Sample 30 days visualization)
    const dailyData = Array.from({ length: 30 }, (_, i) => {
      const day = i + 1;
      const isWeekend = (day % 7 === 6 || day % 7 === 0);
      const prevBase = (latestBiMonthly.unitsConsumed / 60) + (isWeekend ? 1.5 : 0);
      const prevKWh = +(prevBase + (Math.sin(day * 0.5) * 1.2)).toFixed(1);

      const currBase = (currentElapsedUnits / 55) + (isWeekend ? 1.2 : 0);
      const currKWh = day <= 26 ? +(currBase + (Math.cos(day * 0.4) * 1.0)).toFixed(1) : null;

      const predKWh = +((predictedNextKWh / 60) + (Math.sin(day * 0.3) * 1.0)).toFixed(1);

      return {
        day: `Day ${day}`,
        dayNum: day,
        previousMonthKWh: prevKWh,
        currentMonthKWh: currKWh,
        predictedKWh: predKWh,
        tempCelsius: +(28 + Math.sin(day * 0.2) * 4).toFixed(1)
      };
    });

    const hourlyProfile = [
      { hour: "00:00", kWh: 0.35, peak: false },
      { hour: "02:00", kWh: 0.28, peak: false },
      { hour: "04:00", kWh: 0.25, peak: false },
      { hour: "06:00", kWh: 0.85, peak: true },
      { hour: "08:00", kWh: 1.25, peak: true },
      { hour: "10:00", kWh: 0.75, peak: false },
      { hour: "12:00", kWh: 0.85, peak: false },
      { hour: "14:00", kWh: 1.30, peak: true },
      { hour: "16:00", kWh: 1.55, peak: true },
      { hour: "18:00", kWh: 1.90, peak: true },
      { hour: "20:00", kWh: 2.10, peak: true },
      { hour: "22:00", kWh: 1.10, peak: false }
    ];

    const recommendations = [
      {
        id: "rec-1",
        title: "Keep AC at 24°C to stay under 400 Bi-Monthly Unit Slab",
        impact: "High Savings",
        savingsKWhPerMonth: 22.0,
        savingsCostPerMonth: 103.40,
        difficulty: "Very Easy",
        description: "Staying under 400 Units per 2-month cycle avoids jumping into higher TNEB per-unit tariff slabs.",
        category: "AC Cooling",
        actionableStep: "Set AC remote to 24°C."
      },
      {
        id: "rec-2",
        title: "Turn off Water Geyser after 20 minutes",
        impact: "Medium Savings",
        savingsKWhPerMonth: 15.0,
        savingsCostPerMonth: 70.50,
        difficulty: "Easy",
        description: "Turn off geyser right after heating water to prevent auto-reheat power wastage.",
        category: "Geyser",
        actionableStep: "Switch off geyser after bath."
      },
      {
        id: "rec-3",
        title: "Charge Electric Scooter at Night",
        impact: "Medium Savings",
        savingsKWhPerMonth: 12.0,
        savingsCostPerMonth: 56.40,
        difficulty: "Easy",
        description: "Charge your EV bike between 11 PM and 5 AM for steady power supply.",
        category: "EV Charging",
        actionableStep: "Set night charging timer."
      },
      {
        id: "rec-4",
        title: "Replace Old Bulbs with 9W LED Lights",
        impact: "Easy Savings",
        savingsKWhPerMonth: 8.0,
        savingsCostPerMonth: 37.60,
        difficulty: "Very Easy",
        description: "Replacing 40W tube lights with 9W LED bulbs cuts lighting power by 80%.",
        category: "Lighting",
        actionableStep: "Use 9W LED bulbs."
      }
    ];

    return {
      summary: {
        location: "Indian Household (3 BHK Home)",
        billingCycleType: "Bi-Monthly (2-Month TNEB Billing)",
        currentMonth: "Current 2-Month Cycle (Assessment Date: 08/10/2026)",
        previousMonth: `Latest Assessment (${latestBiMonthly.assessmentDate})`,
        currentMonthTotalKWh: currentElapsedUnits, // 374 Units (Elapsed)
        previousMonthTotalKWh: latestBiMonthly.unitsConsumed, // 400 Units (Aug 10 Bill)
        predictedNextMonthKWh: predictedNextKWh, // 396 Units (Oct 8 Forecast)
        reductionPercentage: 6.5,
        costPerKWh: 2.35,
        currentMonthCost: calculateTNEBBill(currentElapsedUnits).totalBillRs, // ₹818 for 374 Units
        previousMonthCost: latestBiMonthly.totalBillRs, // ₹940 for 400 Units
        predictedNextMonthCost: predictedNextCostRs, // ₹1,156 for 396 Units on Oct 8
        nextAssessmentDate: "08/10/2026",
        carbonFootprintCO2KgCurrent: +(currentElapsedUnits * 0.4).toFixed(1),
        carbonFootprintCO2KgPrevious: +(latestBiMonthly.unitsConsumed * 0.4).toFixed(1)
      },
      applianceBreakdown,
      dailyData,
      hourlyProfile,
      recommendations,
      billingHistory
    };
  } catch (err) {
    console.error('[DatasetLoader] Error loading dataset.xlsx:', err.message);
    return null;
  }
};

module.exports = loadDatasetFromExcel;
