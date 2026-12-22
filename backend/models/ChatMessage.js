const mongoose = require('mongoose');

const ChatMessageSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, index: true },
  sender: { type: String, enum: ['user', 'assistant'], required: true },
  message: { type: String, required: true },
  intent: { type: String },
  widget: { type: Object }, // Optional chart/data widget payload attached to assistant response
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ChatMessage', ChatMessageSchema);
