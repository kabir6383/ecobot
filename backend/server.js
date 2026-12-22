require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, getStatus } = require('./config/db');

const energyRoutes = require('./routes/energyRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend and microservice consumers
app.use(cors());
app.use(express.json());

// Initialize Database connection
connectDB();

// Microservice Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'EcoBot Microservice Engine',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: getStatus() ? 'connected' : 'in-memory-fallback',
    llmProvider: process.env.GEMINI_API_KEY ? 'Google Gemini API (gemini-2.5-flash)' : 'EcoBot Smart LLM Engine (Offline Fallback)'
  });
});

// Register API Routes
app.use('/api/energy', energyRoutes);
app.use('/api/chat', chatRoutes);

// Microservice API Specs / Interactive Documentation JSON
app.get('/api/docs', (req, res) => {
  res.json({
    serviceName: 'EcoBot GenAI & Energy Analytics Microservice API',
    description: 'REST API service for energy monitoring, predictions, scenario simulation, and LLM chatbot integration.',
    endpoints: [
      { path: 'POST /api/chat', desc: 'Interact with EcoBot AI Chatbot with energy dataset context', body: { message: 'String', sessionId: 'String (optional)' } },
      { path: 'GET /api/energy/dashboard', desc: 'Retrieve aggregated metrics (current vs prev month, hourly, breakdown, predictions)' },
      { path: 'GET /api/energy/predictions?days=30', desc: 'Get ML energy prediction forecasts' },
      { path: 'POST /api/energy/simulate', desc: 'Simulate ROI & kWh savings for custom energy saving actions' },
      { path: 'GET /api/energy/recommendations', desc: 'Fetch top AI energy optimization recommendations' },
      { path: 'GET /api/energy/dataset', desc: 'Retrieve high-resolution historical telemetry dataset' },
      { path: 'GET /api/health', desc: 'Check microservice status and active database/LLM mode' }
    ]
  });
});

// Default 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found. Refer to GET /api/docs for available APIs.' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ success: false, error: 'Internal Server Error', message: err.message });
});

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🌱 EcoBot Backend Microservice Server is active!`);
  console.log(`🌐 Server running on: http://localhost:${PORT}`);
  console.log(`📡 Health Check:     http://localhost:${PORT}/api/health`);
  console.log(`📚 API Docs:         http://localhost:${PORT}/api/docs`);
  console.log(`=======================================================`);
});
