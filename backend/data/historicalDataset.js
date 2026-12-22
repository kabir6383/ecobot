/**
 * EcoBot Energy Consumption Dataset
 * Loads dataset.xlsx if available, or falls back to static dataset.
 */

const loadDatasetFromExcel = require('./datasetLoader');

let dataset = loadDatasetFromExcel();

if (!dataset) {
  dataset = {
    summary: {
      location: "Indian Household (3 BHK Home)",
      currentMonth: "August 2026",
      previousMonth: "June 2026",
      currentMonthTotalKWh: 400.0,
      previousMonthTotalKWh: 424.0,
      predictedNextMonthKWh: 360.0,
      reductionPercentage: 5.66,
      costPerKWh: 2.35,
      currentMonthCost: 940.0,
      previousMonthCost: 1201.0,
      predictedNextMonthCost: 846.0,
      carbonFootprintCO2KgCurrent: 160.0,
      carbonFootprintCO2KgPrevious: 169.6
    },
    applianceBreakdown: [
      { name: "AC & Air Cooling", currentKWh: 176.0, previousKWh: 186.6, sharePercent: 44.0, color: "#10B981" },
      { name: "Water Heater (Geyser)", currentKWh: 78.0, previousKWh: 82.7, sharePercent: 19.5, color: "#06B6D4" },
      { name: "Fridge & Kitchen Appliances", currentKWh: 62.0, previousKWh: 65.7, sharePercent: 15.5, color: "#3B82F6" },
      { name: "Ceiling Fans & LED Lights", currentKWh: 36.0, previousKWh: 38.2, sharePercent: 9.0, color: "#F59E0B" },
      { name: "Electric Scooter / Bike Charger", currentKWh: 30.8, previousKWh: 32.7, sharePercent: 7.7, color: "#8B5CF6" },
      { name: "TV, Wi-Fi & Laptop Chargers", currentKWh: 17.2, previousKWh: 18.2, sharePercent: 4.3, color: "#EC4899" }
    ],
    dailyData: Array.from({ length: 30 }, (_, i) => {
      const day = i + 1;
      const isWeekend = (day % 7 === 6 || day % 7 === 0);
      const prevBase = 14.1 + (isWeekend ? 2.5 : 0);
      const prevKWh = +(prevBase + (Math.sin(day * 0.5) * 1.5)).toFixed(1);
      const currBase = 13.3 + (isWeekend ? 2.0 : 0);
      const currKWh = day <= 15 ? +(currBase + (Math.cos(day * 0.4) * 1.2)).toFixed(1) : null;
      const predKWh = +(12.0 + (Math.sin(day * 0.3) * 1.1)).toFixed(1);

      return {
        day: `Day ${day}`,
        dayNum: day,
        previousMonthKWh: prevKWh,
        currentMonthKWh: currKWh,
        predictedKWh: predKWh,
        tempCelsius: +(28 + Math.sin(day * 0.2) * 4).toFixed(1)
      };
    }),
    hourlyProfile: [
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
    ],
    recommendations: [
      {
        id: "rec-1",
        title: "Set AC Temperature to 24°C instead of 18°C",
        impact: "High Savings",
        savingsKWhPerMonth: 45.0,
        savingsCostPerMonth: 105.75,
        difficulty: "Very Easy",
        description: "Setting your AC temperature to 24°C cools your room comfortably while cutting your AC bill by up to 24%.",
        category: "AC Cooling",
        actionableStep: "Set AC remote to 24°C."
      },
      {
        id: "rec-2",
        title: "Turn off Water Geyser after 20 minutes",
        impact: "Medium Savings",
        savingsKWhPerMonth: 28.0,
        savingsCostPerMonth: 65.80,
        difficulty: "Easy",
        description: "Turn off the geyser right after heating water to prevent auto-reheat power wastage.",
        category: "Geyser",
        actionableStep: "Switch off geyser after bath."
      },
      {
        id: "rec-3",
        title: "Charge Electric Scooter at Night",
        impact: "Medium Savings",
        savingsKWhPerMonth: 22.0,
        savingsCostPerMonth: 51.70,
        difficulty: "Easy",
        description: "Charge your EV bike between 11 PM and 5 AM for steady power supply.",
        category: "EV Charging",
        actionableStep: "Set night charging timer."
      },
      {
        id: "rec-4",
        title: "Replace Old Filament Bulbs with LED Lights",
        impact: "Easy Savings",
        savingsKWhPerMonth: 14.0,
        savingsCostPerMonth: 32.90,
        difficulty: "Very Easy",
        description: "Replacing 40W tube lights with 9W LED bulbs cuts lighting power by 80%.",
        category: "Lighting",
        actionableStep: "Use 9W LED bulbs."
      }
    ]
  };
}

module.exports = dataset;
