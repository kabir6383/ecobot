# 🌱 EcoBot AI - GenAI Energy Management & Chatbot Service

EcoBot is a state-of-the-art **Full Stack MERN & GenAI Platform** that upgrades traditional NLP chatbots into a high-performance, dataset-grounded **LLM AI Energy Management System**. 

EcoBot enables smart buildings and home users to monitor historical energy consumption, visualize current vs. previous month trends, run predictive ML forecasts, simulate energy-saving scenarios, and interact with a GenAI AI Advisor via web interface or microservice REST API.

---

## ✨ Features & Highlights

### 1. 📊 Interactive Smart Energy Dashboard
- **Current vs. Previous Month Comparison**: Track high-resolution kWh telemetry (October 420.5 kWh vs September 510.2 kWh, achieving a **17.58% reduction**).
- **Zone & Appliance Share**: Breakdown across HVAC (44%), Water Heating (19.5%), Refrigeration (15.5%), Lighting (9%), EV Charger (7.7%), and Electronics.
- **24-Hour Peak Hour Telemetry**: Visualizes peak demand hours (14:00 - 20:00) with color-coded bar charts.
- **AI Action Cards**: Quick savings tips with 1-click "Ask EcoBot" triggers.

### 2. 🤖 GenAI AI Eco Assistant (Chat Page)
- **Google Gemini LLM Integration**: Enriched with live telemetry data context via prompt engineering.
- **Resilient Fallback Engine**: Includes a local smart LLM engine if an API key is not configured, guaranteeing 100% reliable functionality out-of-the-box.
- **Visual Interactive Widgets**: Embedded responsive comparison charts, 30-day forecast pills, and recommendation action lists directly inside AI chat replies!
- **Quick Prompt Chips**: Instant 1-click triggers for HVAC optimization, 30-day forecasts, and EV charging schedules.

### 3. 🔮 Forecast & Scenario Simulator
- **Interactive Thermostat & EV Controls**: Real-time sliders for HVAC target temperatures (+1°C to +4°C) and super off-peak EV charging shifts.
- **Instant ROI Calculation**: Real-time calculation of monthly kWh saved, bill dollar savings ($), and CO2 reduction (kg).
- **30-Day High-Resolution Telemetry Forecast**: Table breakdown with CSV export capability.

### 4. 🔌 Microservice API Architecture
- Designed as an easily integrable **Microservice REST API** to connect with any web, mobile, or IoT smart home application.
- **Interactive API Sandbox**: Test REST endpoints live inside the developer hub UI!
- **Code Snippets**: Quick-copy snippets for JavaScript Fetch, Python, and cURL.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS, Recharts, Lucide Icons, Glassmorphism Design System.
- **Backend**: Node.js, Express, Cors, Dotenv.
- **AI & GenAI**: Google Gemini API (`@google/generative-ai`) + Context-Aware Telemetry Reasoning Engine.
- **Database**: MongoDB & Mongoose (with automatic in-memory fallback for offline environments).

---

## 🚀 Quick Start Guide

### 1. Start the Backend Microservice
```bash
cd backend
npm start
```
*Backend will run on **http://localhost:5000***  
*API Docs available at **http://localhost:5000/api/docs***  
*Health Check at **http://localhost:5000/api/health***

### 2. Start the React Frontend Application
```bash
cd frontend
npm run dev
```
*Frontend will run on **http://localhost:3000***

---

## 📡 REST Microservice API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/chat` | Send prompt to EcoBot GenAI Assistant with energy dataset context |
| `GET` | `/api/energy/dashboard` | Fetch aggregated energy telemetry, daily curves, and category breakdown |
| `GET` | `/api/energy/predictions` | Retrieve 30-day ML energy forecast |
| `POST` | `/api/energy/simulate` | Simulate custom savings scenario and calculate instant ROI |
| `GET` | `/api/energy/recommendations` | Get top AI energy optimization recommendations |
| `GET` | `/api/energy/dataset` | Raw historical telemetry dataset |
| `GET` | `/api/health` | Check microservice status and active database/LLM mode |
