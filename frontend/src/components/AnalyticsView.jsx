import React, { useState, useEffect } from 'react';
import { Sliders, Download, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function AnalyticsView({ dailyData }) {
  const [thermostatTemp, setThermostatTemp] = useState(2);
  const [shiftEV, setShiftEV] = useState(true);
  const [upgradeLED, setUpgradeLED] = useState(false);
  const [simResult, setSimResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/energy/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          thermostatAdjustDegrees: thermostatTemp,
          shiftEVCharging: shiftEV,
          upgradeLEDs: upgradeLED
        })
      });
      const data = await res.json();
      if (data.success) {
        setSimResult(data.simulation);
      }
    } catch (e) {
      console.error('Simulation failed:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [thermostatTemp, shiftEV, upgradeLED]);

  const handleExportCSV = () => {
    if (!dailyData) return;
    const headers = ['Day', 'Last_Month_Units', 'This_Month_Units', 'Next_Month_Target_Units', 'Temp_Celsius'];
    const rows = dailyData.map(d => [d.day, d.previousMonthKWh, d.currentMonthKWh || '', d.predictedKWh, d.tempCelsius]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Home_Electricity_Usage_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-6 rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Sliders className="w-6 h-6 text-emerald-400" />
            <span>Electricity Bill Savings Calculator</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Adjust sliders for AC temperature, Geyser timers, and LED bulbs to see how much money (₹) you can save every month.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium px-4 py-2.5 rounded-xl text-sm border border-slate-700 transition-all self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Download Usage Report (CSV)</span>
        </button>
      </div>

      {/* Simulator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Card */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-6">
          <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-3">
            Simple Home Controls
          </h2>

          {/* AC Temp Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">Keep AC Temperature at:</span>
              <span className="text-emerald-400">{22 + thermostatTemp}°C (+{thermostatTemp}°C)</span>
            </div>
            <input
              type="range"
              min="0"
              max="4"
              step="1"
              value={thermostatTemp}
              onChange={(e) => setThermostatTemp(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <p className="text-[11px] text-slate-500">Keeping AC at 24°C or 25°C instead of 20°C saves up to 24% AC power.</p>
          </div>

          {/* Shift EV Charger */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
            <div>
              <div className="text-xs font-semibold text-slate-200">Night Scooter/EV Charging</div>
              <div className="text-[11px] text-slate-500">Charge between 11 PM and 5 AM</div>
            </div>
            <input
              type="checkbox"
              checked={shiftEV}
              onChange={(e) => setShiftEV(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-500 bg-slate-950 border-slate-700 focus:ring-emerald-500"
            />
          </div>

          {/* LED Upgrade */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
            <div>
              <div className="text-xs font-semibold text-slate-200">Replace Filament Bulbs with LEDs</div>
              <div className="text-[11px] text-slate-500">Use 9W LED bulbs</div>
            </div>
            <input
              type="checkbox"
              checked={upgradeLED}
              onChange={(e) => setUpgradeLED(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-500 bg-slate-950 border-slate-700 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Live Simulation Output Cards */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-6">
              <h2 className="text-lg font-bold text-white">Your Monthly Bill Savings Summary</h2>
              {loading && <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" />}
            </div>

            {simResult && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-xs text-slate-400 block mb-1">Power Units Saved</span>
                  <div className="text-2xl font-bold text-emerald-400">+{simResult.totalSavingsKWh} Units</div>
                  <span className="text-[11px] text-emerald-400/80 font-medium">-{simResult.percentageSaved}% bill reduction</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-xs text-slate-400 block mb-1">Estimated Monthly Rupee Savings</span>
                  <div className="text-2xl font-bold text-white">₹{Math.round(simResult.totalSavingsKWh * 7.50)}</div>
                  <span className="text-[11px] text-slate-400 font-medium">saved in your wallet</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-xs text-slate-400 block mb-1">Environment CO2 Reduced</span>
                  <div className="text-2xl font-bold text-cyan-400">{simResult.co2ReductionKg} kg</div>
                  <span className="text-[11px] text-slate-400 font-medium">cleaner air impact</span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-300">Active Saving Habits Applied:</h4>
              {simResult?.actionsTaken.map((act, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{act}</span>
                </div>
              ))}
              {simResult?.actionsTaken.length === 0 && (
                <p className="text-xs text-slate-500 italic">Adjust controls on the left to calculate savings.</p>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Previous Usage: 420 Units/mo</span>
            <span className="font-semibold text-white">New Target: {simResult?.newTotalKWh} Units/mo (₹{Math.round(simResult?.newTotalKWh * 7.50)})</span>
          </div>
        </div>
      </div>

      {/* Daily Usage Table */}
      <div className="glass-card p-6 rounded-2xl border border-slate-800">
        <h2 className="text-lg font-bold text-white mb-4">Daily Power Units Breakdown</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">Day</th>
                <th className="p-3">Last Month (Sep Units)</th>
                <th className="p-3">This Month (Oct Units)</th>
                <th className="p-3">Target (Nov Units)</th>
                <th className="p-3">Outdoor Temp (°C)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {dailyData?.slice(0, 15).map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 font-semibold text-white">{row.day}</td>
                  <td className="p-3 text-cyan-400">{row.previousMonthKWh} Units</td>
                  <td className="p-3 text-emerald-400">{row.currentMonthKWh ? `${row.currentMonthKWh} Units` : '—'}</td>
                  <td className="p-3 text-purple-400">{row.predictedKWh} Units</td>
                  <td className="p-3 text-slate-400">{row.tempCelsius}°C</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
