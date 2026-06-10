import { useState, useEffect, useRef } from 'react';
import { Leaf, Clock, ArrowRight, Fingerprint, RefreshCw, TrendingUp, TrendingDown, Minus } from 'lucide-react';

// CO2 estimator data
const CO2_DATA = {
  cars: { count: 1240, factor: 0.21, label: 'Cars', color: '#3b82f6', icon: '🚗' },
  buses: { count: 87, factor: 0.89, label: 'Buses', color: '#8b5cf6', icon: '🚌' },
  trucks: { count: 143, factor: 1.42, label: 'Trucks', color: '#f59e0b', icon: '🚛' },
  motorcycles: { count: 534, factor: 0.09, label: 'Motorbikes', color: '#10b981', icon: '🏍️' },
};

// Traffic fingerprint hourly data (0-23)
const FINGERPRINT = [
  12, 8, 5, 4, 6, 14, 42, 78, 91, 82, 65, 55,
  60, 72, 68, 74, 88, 95, 87, 71, 55, 40, 28, 18
];

// O-D flow data
const OD_FLOWS = [
  { from: 'North', to: 'South', count: 1240, pct: 28 },
  { from: 'North', to: 'East', count: 880, pct: 20 },
  { from: 'South', to: 'West', count: 760, pct: 17 },
  { from: 'East', to: 'West', count: 650, pct: 15 },
  { from: 'West', to: 'North', count: 520, pct: 12 },
  { from: 'South', to: 'North', count: 380, pct: 8 },
];

// Dwell time analysis
const DWELL_DATA = [
  { zone: 'North Approach', avgDwell: 42, maxDwell: 180, minDwell: 12, trend: 'up' },
  { zone: 'South Approach', avgDwell: 67, maxDwell: 240, minDwell: 18, trend: 'up' },
  { zone: 'East Approach', avgDwell: 35, maxDwell: 120, minDwell: 8, trend: 'down' },
  { zone: 'West Approach', avgDwell: 88, maxDwell: 320, minDwell: 22, trend: 'up' },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HEATMAP = DAYS.map(() => Array.from({ length: 24 }, () => Math.floor(Math.random() * 100)));

export default function AdvancedAnalytics() {
  const [activeTab, setActiveTab] = useState<'co2' | 'fingerprint' | 'dwell' | 'od'>('co2');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick(p => p + 1), 2000);
    return () => clearInterval(t);
  }, []);

  const totalCO2 = Object.values(CO2_DATA).reduce((sum, v) => sum + v.count * v.factor, 0);
  const treesNeeded = Math.round(totalCO2 / 21);

  // Draw fingerprint heatmap
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || activeTab !== 'fingerprint') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const cellW = W / 24;
    const cellH = H / 7;

    HEATMAP.forEach((row, di) => {
      row.forEach((val, hi) => {
        const intensity = val / 100;
        const r = Math.floor(15 + intensity * 224);
        const g = Math.floor(23 + intensity * 45);
        const b = Math.floor(42 + intensity * 200 * (1 - intensity));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(hi * cellW + 1, di * cellH + 1, cellW - 2, cellH - 2);

        if (val > 60) {
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.font = `bold ${Math.min(cellW, cellH) * 0.4}px Inter`;
          ctx.textAlign = 'center';
          ctx.fillText(val.toString(), hi * cellW + cellW / 2, di * cellH + cellH / 2 + 4);
        }
      });
    });

    // Labels
    ctx.fillStyle = 'rgba(148,163,184,0.8)';
    ctx.font = '10px Inter';
    ctx.textAlign = 'center';
    DAYS.forEach((d, i) => ctx.fillText(d, -20 + 8, i * cellH + cellH / 2 + 4));
  }, [activeTab]);

  const tabs = [
    { id: 'co2' as const, label: '🌿 CO₂ Estimator' },
    { id: 'fingerprint' as const, label: '🔍 Traffic Fingerprint' },
    { id: 'dwell' as const, label: '⏱️ Dwell Time' },
    { id: 'od' as const, label: '🔀 O-D Flow' },
  ];

  return (
    <div className="space-y-5 mt-6">
      <div className="glass rounded-2xl overflow-hidden border border-purple-500/20">
        <div className="p-4 border-b border-slate-700/50 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-200">Advanced City Intelligence</h3>
            <p className="text-xs text-slate-400">Turn raw data into actionable city insights</p>
          </div>
        </div>

        <div className="flex overflow-x-auto border-b border-slate-700/50">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-all border-b-2 ${activeTab === tab.id ? 'border-purple-500 text-purple-400 bg-purple-500/5' : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-700/30'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* CO2 Estimator */}
          {activeTab === 'co2' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(CO2_DATA).map(([, v]) => (
                  <div key={v.label} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{v.icon}</span>
                      <span className="text-sm text-slate-400">{v.label}</span>
                    </div>
                    <p className="text-xl font-bold text-slate-100">{v.count.toLocaleString()}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{v.count} vehicles</p>
                    <p className="text-sm font-semibold mt-2" style={{ color: v.color }}>
                      {(v.count * v.factor).toFixed(0)} kg CO₂
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-gradient-to-r from-green-900/30 to-emerald-900/20 rounded-2xl p-6 border border-green-500/20">
                <div className="flex items-start gap-4">
                  <Leaf className="w-10 h-10 text-green-400 flex-shrink-0" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-green-300 text-lg">Daily CO₂ Emission Estimate</h4>
                    <p className="text-3xl font-bold text-white mt-1">{totalCO2.toFixed(0)} <span className="text-lg text-slate-400">kg CO₂/day</span></p>
                    <p className="text-sm text-slate-300 mt-2">
                      Equivalent to <span className="text-green-400 font-bold">{treesNeeded.toLocaleString()} trees</span> needed to offset today's emissions.
                      Smart signal optimization could reduce this by <span className="text-green-400 font-bold">~18%</span>.
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">vs yesterday</p>
                    <p className="text-green-400 font-bold text-lg flex items-center gap-1 justify-end">
                      <TrendingDown className="w-4 h-4" />-7.2%
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-5 pt-4 border-t border-green-500/20">
                  {[['Weekly Total', `${(totalCO2 * 7).toFixed(0)} kg`, 'text-slate-200'], ['Monthly Est.', `${(totalCO2 * 30 / 1000).toFixed(1)} tonnes`, 'text-yellow-400'], ['Reduction Goal', '−18% by Q4', 'text-green-400']].map(([l, v, c]) => (
                    <div key={l}>
                      <p className="text-xs text-slate-400">{l}</p>
                      <p className={`font-semibold ${c}`}>{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Traffic Fingerprint */}
          {activeTab === 'fingerprint' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-semibold text-slate-200 flex items-center gap-2">
                    <Fingerprint className="w-4 h-4 text-purple-400" />Traffic Fingerprint Heatmap
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">Vehicle density by day and hour — unique traffic pattern signature</p>
                </div>
                <button className="flex items-center gap-2 text-xs px-3 py-1.5 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600">
                  <RefreshCw className="w-3 h-3" />Refresh
                </button>
              </div>
              {/* Hour labels */}
              <div className="flex text-xs text-slate-500 ml-6 mb-1">
                {[0, 3, 6, 9, 12, 15, 18, 21].map(h => (
                  <span key={h} style={{ flex: 1 }}>{h}:00</span>
                ))}
              </div>
              <div className="flex gap-2">
                <div className="flex flex-col justify-around text-xs text-slate-500 w-6">
                  {DAYS.map(d => <span key={d}>{d}</span>)}
                </div>
                <canvas ref={canvasRef} width={720} height={224} className="w-full rounded-xl overflow-hidden" style={{ imageRendering: 'pixelated' }} />
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
                <span>Low</span>
                <div className="flex gap-1">
                  {['#1a2a4a', '#1e3a6e', '#2563eb', '#60a5fa', '#ef4444', '#dc2626'].map(c => (
                    <div key={c} className="w-6 h-3 rounded" style={{ background: c }} />
                  ))}
                </div>
                <span>High</span>
              </div>
              {/* Peak pattern insights */}
              <div className="grid grid-cols-3 gap-3 mt-3">
                {[
                  { label: 'Morning Peak', time: '8:00–9:00 AM', value: '91', trend: 'up' },
                  { label: 'Evening Peak', time: '5:00–7:00 PM', value: '88–95', trend: 'up' },
                  { label: 'Lowest Traffic', time: '3:00–4:00 AM', value: '4–5', trend: 'down' },
                ].map(p => (
                  <div key={p.label} className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/30">
                    <p className="text-xs text-slate-400">{p.label}</p>
                    <p className="text-sm font-medium text-slate-200 mt-0.5">{p.time}</p>
                    <p className="text-lg font-bold text-slate-100 mt-0.5">{p.value}%</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dwell Time Analysis */}
          {activeTab === 'dwell' && (
            <div className="space-y-4">
              <div className="mb-2">
                <h4 className="font-semibold text-slate-200 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-400" />Dwell Time Analysis
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">Average time vehicles spend waiting at each approach</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {DWELL_DATA.map(d => (
                  <div key={d.zone} className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/30">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-medium text-slate-200">{d.zone}</p>
                      <span className={`flex items-center gap-1 text-sm ${d.trend === 'up' ? 'text-red-400' : 'text-green-400'}`}>
                        {d.trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {d.trend === 'up' ? '+12%' : '-8%'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      {[['Avg', d.avgDwell, 'text-blue-400'], ['Max', d.maxDwell, 'text-red-400'], ['Min', d.minDwell, 'text-green-400']].map(([l, v, c]) => (
                        <div key={l as string} className="bg-slate-700/40 rounded-lg p-2">
                          <p className="text-xs text-slate-400">{l}</p>
                          <p className={`text-xl font-bold ${c}`}>{v}s</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3">
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-red-500 transition-all duration-500"
                          style={{ width: `${(d.avgDwell / 100) * 100}%` }} />
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{d.avgDwell}s avg · Target: &lt;45s</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Origin-Destination Flow */}
          {activeTab === 'od' && (
            <div className="space-y-4">
              <div className="mb-2">
                <h4 className="font-semibold text-slate-200">Origin-Destination Flow Diagram</h4>
                <p className="text-xs text-slate-400 mt-0.5">Vehicle movement patterns between junction approaches</p>
              </div>
              {/* Visual OD matrix */}
              <div className="grid grid-cols-4 gap-2 text-xs text-center mb-4">
                <div />
                {['→ North', '→ South', '→ East', '→ West'].map(d => (
                  <div key={d} className="bg-slate-800 rounded-lg py-2 font-medium text-slate-300">{d}</div>
                ))}
                {['From North', 'From South', 'From East', 'From West'].map((row, ri) => (
                  <>
                    <div key={row} className="bg-slate-800 rounded-lg py-2 font-medium text-slate-300 flex items-center justify-center">{row}</div>
                    {[0, 1, 2, 3].map(ci => {
                      if (ri === ci) return <div key={ci} className="bg-slate-700/30 rounded-lg py-2 text-slate-600">—</div>;
                      const val = Math.floor(Math.random() * 900) + 100;
                      const intensity = val / 1000;
                      return (
                        <div key={ci} className="rounded-lg py-2 font-semibold transition-all"
                          style={{ background: `rgba(59,130,246,${intensity * 0.5})`, color: intensity > 0.4 ? '#fff' : '#94a3b8' }}>
                          {val}
                        </div>
                      );
                    })}
                  </>
                ))}
              </div>
              {/* Top flows */}
              <div className="space-y-3">
                <h5 className="text-sm font-medium text-slate-300">Top Traffic Flows</h5>
                {OD_FLOWS.map(flow => (
                  <div key={`${flow.from}-${flow.to}`} className="flex items-center gap-3 bg-slate-800/50 rounded-xl p-3 border border-slate-700/30">
                    <span className="text-slate-300 text-sm font-medium w-8">{flow.from}</span>
                    <ArrowRight className="w-4 h-4 text-blue-400 flex-shrink-0" />
                    <span className="text-slate-300 text-sm font-medium w-8">{flow.to}</span>
                    <div className="flex-1 mx-3">
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-2 bg-blue-500 rounded-full" style={{ width: `${flow.pct * 3.5}%` }} />
                      </div>
                    </div>
                    <span className="text-slate-200 font-semibold text-sm w-14 text-right">{flow.count.toLocaleString()}</span>
                    <span className="text-slate-400 text-xs w-8 text-right">{flow.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
