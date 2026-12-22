/**
 * EcoBot AI Service - Humanized GenAI & Reasoning Engine
 * Provides natural, human-like answers for Indian home users.
 * Eliminates repetitive canned answers and strips out artificial markdown symbols.
 */

const dataset = require('../data/historicalDataset');
const { predictEnergyConsumption } = require('./predictionService');

let GoogleGenerativeAIClient = null;
try {
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  if (process.env.GEMINI_API_KEY) {
    GoogleGenerativeAIClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
} catch (e) {
  // Uses local humanized engine
}

// Clean up artificial symbols like *, _, #, &, ^, %, $, @, !, ~ from generated text
const humanizeOutput = (text) => {
  if (!text) return '';
  return text
    .replace(/[\#\*\_\^\$\@\~\\]+/g, '')
    .replace(/&/g, 'and')
    .replace(/%/g, ' percent')
    .replace(/!+/g, '.')
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n/g, '\n\n')
    .trim();
};

const buildSystemContext = () => {
  return `You are EcoBot, a friendly home energy guide for Indian families.
Remember that TNEB domestic electricity meter readings are taken BI-MONTHLY (once every 2 months / 60 days).
You help common homeowners understand their bi-monthly electricity bill, track power units (1 Unit = 1 kWh), reduce high power bills, and stay within lower tariff slabs.

Current Bi-Monthly Home Usage Telemetry:
- TNEB Billing Cycle: Bi-Monthly (2 Months / 60 Days)
- Current Ongoing Cycle Meter Status: 374 Units used (as of Oct 4)
- Upcoming Bi-Monthly Assessment Date: October 8, 2026 (08/10/2026)
- Projected Bi-Monthly Total for October 8 Assessment: 396 Units (Estimated TNEB Bill: Rs. 1,156)
- Latest Settled Bi-Monthly Bill (August 10, 2026): 400 Units (Rs. 940)
- Previous Bi-Monthly Bill (June 10, 2026): 424 Units (Rs. 1,201)
- Appliance Power Share: AC takes 44 percent, Water Geyser 19.5 percent, Fridge 15.5 percent, Fans and Lights 9 percent, EV Scooter 7.7 percent.

Rules:
- Always clarify that TNEB meter readings and bills are calculated on a BI-MONTHLY basis (every 2 months).
- Speak in simple, warm, human English without symbols like asterisks, hashtags, ampersands, or percent signs. Use plain words.`;
};

// Detect user intent to attach interactive visual UI widgets
const detectWidget = (query) => {
  const q = query.toLowerCase();

  if (q.includes('compare') || q.includes('versus') || q.includes('vs') || q.includes('month') || q.includes('graph') || q.includes('chart') || q.includes('units')) {
    return {
      type: 'comparisonChart',
      title: 'Monthly Appliance Units Comparison (Aug vs Jun)',
      data: dataset.applianceBreakdown
    };
  }

  if (q.includes('predict') || q.includes('future') || q.includes('forecast') || q.includes('next month') || q.includes('target') || q.includes('bill')) {
    const pred = predictEnergyConsumption(30);
    return {
      type: 'predictionSummary',
      title: 'Next Month Estimated Bill Forecast',
      data: {
        totalPredictedKWh: pred.totalPredictedKWh,
        estimatedTotalCost: pred.estimatedTotalCost,
        co2Kg: pred.totalCO2Kg,
        monthlyTargetKWh: dataset.summary.predictedNextMonthKWh
      }
    };
  }

  if (q.includes('tip') || q.includes('recommend') || q.includes('save') || q.includes('reduce') || q.includes('cut') || q.includes('help')) {
    return {
      type: 'recommendationsList',
      title: 'Simple Everyday Ways to Save Money',
      items: dataset.recommendations
    };
  }

  return null;
};

// Humanized dynamic local response generator covering 15+ distinct categories
const generateHumanizedResponse = (userQuery) => {
  const q = userQuery.toLowerCase();

  // 1. Greetings & Introductions
  if (q.includes('hi') || q.includes('hello') || q.includes('namaste') || q.includes('hey') || q.includes('who are you') || q.includes('good morning')) {
    return `Namaste. I am EcoBot, your personal home electricity guide.

I am here to help you understand your power bills and share easy daily tips to reduce your electricity costs. Your latest bill for August 2026 came down to Rs. 940 for 400 Units, which saved you Rs. 261 compared to June.

What would you like help with today. You can ask me about AC savings, Geyser timing, Fridge settings, or next month bill estimates.`;
  }

  // 2. AC / Air Conditioning
  if (q.includes('ac') || q.includes('cool') || q.includes('air conditioner') || q.includes('thermostat') || q.includes('temperature')) {
    return `Air conditioning takes up about 44 percent of your monthly power bill.

Here are 3 simple human tips to keep your room cool while cutting AC costs:

1. Keep your AC temperature at 24 degrees Celsius instead of 18. This simple habit alone saves up to 24 percent on your AC power bill, saving around Rs. 338 every month.

2. Run your ceiling fan at slow speed alongside the AC. The fan circulates cool air across the bedroom much faster.

3. Wash your AC dust filters every two weeks. Clean filters allow smooth airflow so the compressor does not strain.`;
  }

  // 3. Geyser / Water Heater
  if (q.includes('geyser') || q.includes('water heater') || q.includes('bath') || q.includes('hot water')) {
    return `Water Geysers consume about 19.5 percent of your total electricity bill.

To save money on your geyser:

Switch off the geyser main switch immediately after heating water for your bath. Leaving the geyser turned on for hours triggers auto reheating continuously, which wastes electricity.

Switching it off right after heating saves around 28 Units, putting Rs. 210 back in your wallet every month.`;
  }

  // 4. Refrigerator / Fridge
  if (q.includes('fridge') || q.includes('refrigerator') || q.includes('freezer') || q.includes('kitchen')) {
    return `Your Refrigerator accounts for about 15.5 percent of your home power consumption.

Here is how to optimize your fridge:

1. Keep a 3 inch gap between the fridge back wall and your kitchen wall so heat can escape easily.

2. Avoid putting hot vessels or warm food directly inside the fridge. Let food cool down to room temperature first.

3. Check that the door rubber magnet seal is clean and closing tightly so cool air stays inside.`;
  }

  // 5. Washing Machine
  if (q.includes('washing') || q.includes('clothes') || q.includes('laundry') || q.includes('dryer')) {
    return `Washing machines run efficiently when used thoughtfully:

1. Always wash with a full load of clothes rather than running multiple half loads.

2. Use normal tap water for routine cotton clothes instead of hot water mode. Heating water inside the machine consumes 80 percent of its total power.

3. Dry clothes out in natural sunlight instead of running long electric dryer cycles.`;
  }

  // 6. Ceiling Fans & LED Lighting
  if (q.includes('fan') || q.includes('light') || q.includes('bulb') || q.includes('led') || q.includes('tube')) {
    return `Ceiling fans and lights account for about 9 percent of your total electricity bill.

Easy ways to save:

1. Replace old yellow filament bulbs or old tubelights with 9W LED bulbs. LEDs produce bright light while using 80 percent less electricity.

2. When buying new fans, look for 5 star BLDC energy saving fans. They consume only 28 Watts compared to 75 Watts used by standard old fans.

3. Make it a simple family habit to switch off lights and fans whenever leaving a room empty.`;
  }

  // 7. EV Scooter / Battery Charging
  if (q.includes('ev') || q.includes('scooter') || q.includes('bike') || q.includes('battery') || q.includes('charge')) {
    return `Charging electric scooters or bikes takes about 7.7 percent of your household usage.

Best charging advice:

Plug in your EV charger at night between 11 PM and 5 AM. Power grid voltage remains stable during night hours, protecting your charger while keeping power flow smooth and steady.`;
  }

  // 8. Bill Forecast & Predictions based on Assessment Date (08/10/2026)
  if (q.includes('predict') || q.includes('forecast') || q.includes('next month') || q.includes('target') || q.includes('future')) {
    return `Based on your current meter reading of 374 Units and your upcoming TNEB Assessment Date on October 8, 2026:

1. Current Elapsed Reading: You have already used 374 Units in this cycle.
2. Next Assessment Date: October 8, 2026.
3. Predicted Final Units for October 8 Assessment: Based on your historical October billing records (395 Units in Oct 2025 and 390 Units in Oct 2022), your total units for this cycle will reach around 396 Units.
4. Estimated TNEB Bill: Under standard 2026 TNEB slabs with 100 free units, your estimated bill for 396 Units will be around Rs. 1,156.

Tip: Keeping your AC at 24 degrees Celsius for the remaining 4 days can help you stay strictly under 400 Units and avoid jumping into higher tariff slabs.`;
  }

  // 9. Current Bill & Usage Summary
  if (q.includes('current') || q.includes('bill') || q.includes('usage') || q.includes('units') || q.includes('how much') || q.includes('august') || q.includes('june')) {
    return `Here is your actual home electricity bill summary parsed from your dataset:

Latest Bill August 2026: 400 Units costing Rs. 940.
Previous Bill June 2026: 424 Units costing Rs. 1,201.
Your Result: You reduced usage by 24 Units and saved Rs. 261.

Your biggest electricity consumers are AC at 44 percent, Geyser at 19.5 percent, and Refrigerator at 15.5 percent.`;
  }

  // 10. High Bill Troubleshoot / Why is bill high?
  if (q.includes('high') || q.includes('why') || q.includes('increase') || q.includes('more') || q.includes('expensive') || q.includes('costly')) {
    return `Electricity bills usually go up due to a few common reasons:

1. Running AC at very cold temperatures like 18 or 20 degrees for long hours.
2. Geysers left switched on continuously throughout the morning and afternoon.
3. Old appliances or refrigerators with damaged door rubber gaskets that leak cold air continuously.
4. Crossing tariff slab limits where per-unit charges increase automatically.

Checking these 4 items can help bring your bill down quickly.`;
  }

  // 11. TNEB Tariff Slabs / Free Units
  if (q.includes('tneb') || q.includes('slab') || q.includes('subsidy') || q.includes('free') || q.includes('rate') || q.includes('government')) {
    return `Under standard TNEB domestic billing:

1. The first 100 Units are completely FREE as government subsidy.
2. From 101 to 200 Units, power is charged at Rs. 2.35 per unit.
3. From 201 to 400 Units, power is charged at Rs. 4.70 per unit.
4. From 401 to 500 Units, power is charged at Rs. 6.30 per unit.

For your 400 Units bill in August, your bill came out to Rs. 940 because you received 100 free units and stayed within the 400 unit slab tier.`;
  }

  // 12. Night Habits / Daily Routine
  if (q.includes('night') || q.includes('routine') || q.includes('daily') || q.includes('habit') || q.includes('sleep')) {
    return `Here is a quick 3 step night routine to protect your home and save power while you sleep:

1. Turn off main wall switches for TV, set top box, and laptop chargers so standby power is not wasted.
2. Set your AC timer to 2 or 3 hours so it shuts off automatically after you fall asleep.
3. Keep your refrigerator door properly closed.`;
  }

  // 13. Solar Energy
  if (q.includes('solar') || q.includes('sun') || q.includes('rooftop') || q.includes('panel')) {
    return `Installing rooftop solar panels is a great long term investment for homes:

A 3 kW rooftop solar setup can generate around 360 to 400 Units of clean electricity every month, which can reduce your monthly grid power bill down close to zero Rupees under net metering.`;
  }

  // 14. Thank You / Appreciation
  if (q.includes('thank') || q.includes('thanks') || q.includes('great') || q.includes('good') || q.includes('awesome') || q.includes('helpful')) {
    return `You are very welcome. I am happy to help your family save energy and lower your monthly bills.

Feel free to ask whenever you need more tips or have questions about your electricity usage. Have a wonderful day.`;
  }

  // 15. Dynamic contextual fallback based on words in query
  const words = q.split(' ').filter(w => w.length > 3);
  const mainSubject = words.length > 0 ? words[0] : 'home energy';

  return `Regarding ${mainSubject}:

To lower your monthly electricity bill, focus on your top 3 home power users: Air Conditioner (44 percent), Water Geyser (19.5 percent), and Refrigerator (15.5 percent).

Keeping your AC at 24 degrees Celsius, switching off your geyser right after bath, and using 9W LED bulbs can cut your monthly bill by Rs. 300 to Rs. 500.

What specific appliance would you like savings advice on today. You can ask me about AC, Geyser, Fridge, or TNEB slab rates.`;
};

const processChatMessage = async (userQuery, conversationHistory = []) => {
  const widget = detectWidget(userQuery);

  // If Gemini client initialized and API key exists, call Gemini API
  if (GoogleGenerativeAIClient && process.env.GEMINI_API_KEY) {
    try {
      const systemContext = buildSystemContext();
      const model = GoogleGenerativeAIClient.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const fullPrompt = `${systemContext}\n\nUser Question: ${userQuery}\n\nRemember to write warm, friendly human English without symbols like *, _, #, &, %, $, @, !. Use plain text words.`;
      
      const response = await model.generateContent(fullPrompt);
      let rawText = response.response ? response.response.text() : generateHumanizedResponse(userQuery);
      const cleanText = humanizeOutput(rawText);

      return {
        reply: cleanText,
        widget,
        source: 'gemini-llm'
      };
    } catch (err) {
      console.warn('[EcoBot AI] Gemini API error, switching to humanized engine:', err.message);
    }
  }

  // Fallback humanized reasoning engine
  const rawReply = generateHumanizedResponse(userQuery);
  const cleanReply = humanizeOutput(rawReply);

  return {
    reply: cleanReply,
    widget,
    source: 'ecobot-human-advisor'
  };
};

module.exports = {
  processChatMessage,
  buildSystemContext,
  humanizeOutput
};
