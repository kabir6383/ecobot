import React from 'react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell 
} from 'recharts';
import { 
  Zap, Clock, Sparkles, Leaf, Lightbulb, ShieldCheck, ChevronRight, IndianRupee 
} from 'lucide-react';

export default function Dashboard({ summary, dailyData, billingHistory, onAskChat }) {
  if (!summary) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
          <p className="text-slate-400 font-medium">Checking your home electricity usage...</p>
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: 'This Month Bill (October)',
      value: `₹${Math.round(summary.currentMonthCost)}`,
      sub: `${summary.currentMonthTotalKWh} Units used`,
      badge: `-${summary.reductionPercentage}% vs Sep`,
      badgeColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      icon: IndianRupee,
      iconColor: 'text-emerald-400'
    },
    {
      title: 'Last Month Bill (September)',
      value: `₹${Math.round(summary.previousMonthCost)}`,
      sub: `${summary.previousMonthTotalKWh} Units used`,
      badge: 'Previous Bill',
      badgeColor: 'bg-slate-800 text-slate-400 border-slate-700',
      icon: Clock,
      iconColor: 'text-cyan-400'
    },
    {
      title: 'Money Saved This Month',
      value: `₹${summary.monthlyCostSavings}`,
      sub: `Saved 90 Units of Power`,
      badge: 'Good Savings!',
      badgeColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      icon: Zap,
      iconColor: 'text-emerald-400'
    },
    {
      title: 'Next Month Target Bill',
      value: `₹${Math.round(summary.predictedNextMonthCost)}`,
      sub: `Target: ${summary.predictedNextMonthKWh} Units`,
      badge: 'Target -13.2%',
      badgeColor: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
      icon: Sparkles,
      iconColor: 'text-purple-400'
    }
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Banner for Common Man */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden border border-emerald-500/20 bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -z-10 pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Eco Score: Excellent Savings (92/100)
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              My Home Electricity Bill <span className="text-gradient-emerald">& Savings Tracker</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-2xl">
              Understand your daily power units and cut your electricity bill. You saved <span className="text-emerald-400 font-bold">₹672 (90 Units)</span> this month compared to last month!
            </p>
          </div>

          <button
            onClick={() => onAskChat("Explain how TNEB 2026 electricity bill is calculated with 100 free units")}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 self-start md:self-auto"
          >
            <Sparkles className="w-4 h-4 fill-current" />
            <span>TNEB 2026 Tariff Method</span>
          </button>
        </div>
      </div>

      {/* TNEB 2026 Slab Method Info Banner */}
      <div className="glass-card p-4 rounded-xl border border-cyan-500/30 bg-cyan-950/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            ⚡
          </div>
          <div>
            <span className="font-bold text-white block">TNEB 2026 Standard Tariff Billing Method Active</span>
            <span className="text-slate-400 text-[11px]">
              Includes <span className="text-emerald-400 font-semibold">100 Free Units Subsidy</span> (0-100 Units = ₹0) + Bi-Monthly Progressive Slabs (₹2.35 / ₹4.70 / ₹6.30 / ₹8.40 per Unit).
            </span>
          </div>
        </div>

        <button 
          onClick={() => onAskChat("Show my TNEB bill slab breakdown for 400 Units")}
          className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-cyan-500/30 text-cyan-400 hover:bg-slate-800 font-semibold shrink-0"
        >
          View TNEB Slabs
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-card glass-card-hover p-5 rounded-2xl relative">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-400">{card.title}</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full border font-semibold ${card.badgeColor}`}>
                  {card.badge}
                </span>
              </div>
              <div className="flex items-baseline justify-between">
                <h3 className="text-2xl font-bold text-white tracking-tight">{card.value}</h3>
                <Icon className={`w-5 h-5 ${card.iconColor}`} />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-2">
                <span>{card.sub}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Units Usage Comparison */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Daily Power Units Used (1 Unit = 1 kWh)</span>
              </h2>
              <p className="text-xs text-slate-400">Comparing This Month (Oct) vs Last Month (Sep) vs Target (Nov)</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Oct (This Month)
              </span>
              <span className="flex items-center gap-1.5 text-cyan-400">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span> Sep (Last Month)
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCurr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPrev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="dayNum" stroke="#64748B" fontSize={11} tickLine={false} tickFormatter={(val) => `Day ${val}`} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }} 
                  formatter={(val, name) => [`${val} Units`, name]}
                />
                <Area type="monotone" dataKey="previousMonthKWh" name="Sep (Last Month)" stroke="#06B6D4" strokeWidth={2} fillOpacity={1} fill="url(#colorPrev)" />
                <Area type="monotone" dataKey="currentMonthKWh" name="Oct (This Month)" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCurr)" />
                <Area type="monotone" dataKey="predictedKWh" name="Nov (Target)" stroke="#8B5CF6" strokeWidth={2} strokeDasharray="4 4" fill="none" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Home Appliance Bill Share */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-white mb-1">Which Appliance Uses Most Power?</h2>
            <p className="text-xs text-slate-400 mb-6">AC & Geyser make up 63.5% of your total home bill</p>

            <div className="space-y-4">
              {summary.applianceBreakdown.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-300 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                      {item.name}
                    </span>
                    <span className="font-semibold text-slate-200">{item.currentKWh} Units ({item.sharePercent}%)</span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ width: `${item.sharePercent}%`, backgroundColor: item.color }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={() => onAskChat("How to reduce AC electricity bill?")}
            className="mt-6 w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-emerald-500/20 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
          >
            <span>Tips to Lower AC Electricity Bill</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hourly Usage & Easy Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hourly Usage */}
        <div className="glass-card p-6 rounded-2xl border border-slate-800">
          <h2 className="text-lg font-bold text-white mb-1">Daily Home Peak Hours</h2>
          <p className="text-xs text-slate-400 mb-4">Highest usage during Morning Geyser (6-8 AM) & Evening (6-10 PM)</p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.hourlyProfile} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                <XAxis dataKey="hour" stroke="#64748B" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '10px' }} />
                <Bar dataKey="kWh" radius={[4, 4, 0, 0]} name="Units/Hr">
                  {summary.hourlyProfile.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.peak ? '#F59E0B' : '#10B981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Easy Actionable Tips */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-400" />
                <span>Easy Tips to Reduce Your Electricity Bill</span>
              </h2>
              <p className="text-xs text-slate-400">Simple everyday steps every home user can do</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {summary.recommendations.map((rec) => (
              <div 
                key={rec.id} 
                className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {rec.category}
                    </span>
                    <span className="text-xs text-emerald-400 font-bold">
                      Save ₹{Math.round(rec.savingsCostPerMonth)} / Month
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm text-slate-100 mb-1">{rec.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">{rec.description}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <span className="text-[11px] text-slate-500">Savings: {rec.impact}</span>
                  <button
                    onClick={() => onAskChat(`Explain how to do this: ${rec.title}`)}
                    className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <span>Ask EcoBot</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Historical Utility Billing Records Table from dataset.xlsx */}
      {billingHistory && billingHistory.length > 0 && (
        <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>Actual Electricity Utility Billing Records (from dataset.xlsx)</span>
              </h2>
              <p className="text-xs text-slate-400">24 Billing Cycles from 2022 to 2026 parsed from your uploaded Excel dataset</p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
              {billingHistory.length} Cycles Loaded
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Assessment Date</th>
                  <th className="p-3">KWH Meter Reading</th>
                  <th className="p-3">Recorded Demand (kW)</th>
                  <th className="p-3">Units Consumed (kWh)</th>
                  <th className="p-3">Bill Amount (₹)</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {billingHistory.slice(0, 10).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-semibold text-slate-500">{row.cycleIndex}</td>
                    <td className="p-3 font-semibold text-white">{row.assessmentDate}</td>
                    <td className="p-3 font-mono text-cyan-400">{row.kwhMeterReading}</td>
                    <td className="p-3 text-slate-300">{row.recordedDemandKw ? `${row.recordedDemandKw} kW` : '—'}</td>
                    <td className="p-3 font-bold text-emerald-400">{row.unitsConsumed} Units</td>
                    <td className="p-3 font-bold text-amber-400">₹{row.totalBillRs}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
