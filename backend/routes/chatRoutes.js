const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const ChatMessage = require('../models/ChatMessage');
const dbConfig = require('../config/db');

// In-memory fallback history store when MongoDB is not active
const memoryStore = new Map();

/**
 * @route   POST /api/chat
 * @desc    Send a prompt to EcoBot GenAI Assistant and get dataset-grounded response
 * @access  Public / Microservice API
 */
router.post('/', async (req, res) => {
  try {
    const { message, sessionId = 'default-session' } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, error: 'A valid text message string is required.' });
    }

    // Retrieve previous history for context
    let history = [];
    if (dbConfig.getStatus()) {
      try {
        history = await ChatMessage.find({ sessionId }).sort({ timestamp: -1 }).limit(6);
      } catch (e) {
        history = memoryStore.get(sessionId) || [];
      }
    } else {
      history = memoryStore.get(sessionId) || [];
    }

    // Process query with AI Service
    const aiResult = await aiService.processChatMessage(message, history);

    const userMsgObj = {
      sessionId,
      sender: 'user',
      message,
      timestamp: new Date()
    };

    const assistantMsgObj = {
      sessionId,
      sender: 'assistant',
      message: aiResult.reply,
      widget: aiResult.widget || null,
      source: aiResult.source,
      timestamp: new Date()
    };

    // Save to Database / Memory
    if (dbConfig.getStatus()) {
      try {
        await ChatMessage.create(userMsgObj);
        await ChatMessage.create(assistantMsgObj);
      } catch (dbErr) {
        console.warn('Failed saving to mongo:', dbErr.message);
      }
    }

    // Update memory store
    const sessionMsgs = memoryStore.get(sessionId) || [];
    sessionMsgs.push(userMsgObj, assistantMsgObj);
    memoryStore.set(sessionId, sessionMsgs);

    res.json({
      success: true,
      sessionId,
      reply: aiResult.reply,
      widget: aiResult.widget || null,
      source: aiResult.source,
      timestamp: assistantMsgObj.timestamp
    });
  } catch (error) {
    console.error('Chat Route Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process chat message',
      details: error.message
    });
  }
});

/**
 * @route   GET /api/chat/history/:sessionId
 * @desc    Get session chat history
 * @access  Public
 */
router.get('/history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    let messages = [];

    if (dbConfig.getStatus()) {
      try {
        messages = await ChatMessage.find({ sessionId }).sort({ timestamp: 1 });
      } catch (e) {
        messages = memoryStore.get(sessionId) || [];
      }
    } else {
      messages = memoryStore.get(sessionId) || [];
    }

    res.json({
      success: true,
      sessionId,
      messages
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
