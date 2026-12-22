const mongoose = require('mongoose');

const EnergyDataSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  month: { type: String, required: true },
  day: { type: Number, required: true },
  hour: { type: String },
  kwh: { type: Number, required: true },
  category: { type: String, default: 'General' },
  isPredicted: { type: Boolean, default: false },
  metadata: { type: Object, default: {} }
});

module.exports = mongoose.model('EnergyData', EnergyDataSchema);
