import { useState, useEffect } from 'react';
import { Brain, Zap, AlertTriangle, Eye, Users, Car, Shield, Activity, RefreshCw, ChevronRight, Cpu } from 'lucide-react';

const ADAPTIVE_SIGNALS = [
  { id: 'S1', location: 'Main Junction North', currentGreen: 45, optimizedGreen: 38, saving: 7, vehicles: 42, efficiency: 92 },
  { id: 'S2', location: 'Main Junction South', currentGreen: 30, optimizedGreen: 52, saving: -22, vehicles: 78, efficiency: 71 },
  { id: 'S3', location: 'City Center East', currentGreen: 30, optimizedGreen: 41, saving: -11, vehicles: 55, efficiency: 84 },
  { id: 'S4', location: 'Airport Road', currentGreen: 30, optimizedGreen: 24, saving: 6, vehicles: 20, efficiency: 95 },
];

const EMERGENCY_QUEUE = [
  { id: 'E1', type: 'Ambulance', plate: 'KA01X1234', location: 'Main Junction North', eta: '45s', status: 'active', priority: 1 },
  { id: 'E2', type: 'Fire Truck', plate: 'KA02F5678', location: 'City Center East', eta: '2m 10s', status: 'queued', priority: 2 },
  { id: 'E3', type: 'Police', plate: 'KA03P9012', location: 'Highway Junction', eta: '3m 30s', status: 'monitoring', priority: 3 },
];

const WRONGWAY_ALERTS = [
  { id: 'W1', camera: 'CAM002 - South', time: '21:08:42', confidence: 97.3, plate: 'KA05A****', action: 'Alert sent', severity: 'critical' },
  { id: 'W2', camera: 'CAM005 - Ring Rd', time: '20:47:11', confidence: 89.1, plate: 'MH04B****', action: 'Monitoring', severity: 'high' },
];

const PEDESTRIAN_ZONES = [
  { zone: 'North Crossing', density: 78, risk: 'high', count: 34, recommendation: 'Extend pedestrian phase +15s' },
  { zone: 'South Crossing', density: 45, risk: 'medium', count: 19, recommendation: 'Standard timing' },
  { zone: 'East Sidewalk', density: 22, risk: 'low', count: 8, recommendation: 'Reduce phase -5s' },
  { zone: 'West Crossing', density: 91, risk: 'critical', count: 42, recommendation: 'Emergency pedestrian priority!' },
];

const PLATE_ANOMALIES = [
  { plate: 'KA01AB1234', type: 'Stolen Vehicle', camera: 'CAM001', time: '21:11:05', confidence: 99.1, status: 'alert' },
  { plate: 'MH04XY5678', type: 'Expired Registration', camera: 'CAM003', time: '21:09:33', confidence: 94.7, status: 'flag' },
  { plate: 'DL02CD9012', type: 'Multiple Violations', camera: 'CAM002', time: '21:07:21', confidence: 87.2, status: 'watch' },
  { plate: 'KA09EF3456', type: 'Blacklisted', camera: 'CAM004', time: '21:05:14', confidence: 96.8, status: 'alert' },
];

const riskColor: Record<string, string> = { critical: '#dc2626', high: '#ef4444', medium: '#f59e0b', low: '#10b981' };
const statusBadge: Record<string, string> = { alert: 'bg-red-500/20 text-red-400 border-red-500/30', flag: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', watch: 'bg-blue-500/20 text-blue-400 border-blue-500/30' };

export default function AIInnovation() {
  const [tick, setTick] = useState(0);
  const [activeTab, setActiveTab] = useState<'signals' | 'emergency' | 'wrongway' | 'pedestrian' | 'plates'>('signals');
  const [processingLoad, setProcessingLoad] = useState(67);

  useEffect(() => {
    const t = setInterval(() => {
      setTick(p => p + 1);
      setProcessingLoad(67 + Math.sin(Date.now() / 2000) * 12);
    }, 800);
    return () => clearInterval(t);
  }, []);

  const tabs = [
    { id: 'signals', label: 'Adaptive Signals', icon: Zap },
    { id: 'emergency', label: 'Emergency Preemption', icon: Shield },
    { id: 'wrongway', label: 'Wrong-Way Detection', icon: AlertTriangle },
    { id: 'pedestrian', label: 'Pedestrian Density', icon: Users },
    { id: 'plates', label: 'Plate Anomalies', icon: Car },
  ] as const;

  return (
    <div className="space-y-6">
      {/* AI Status Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'AI Engine', value: 'ONLINE', sub: 'YOLOv8 + LSTM', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
          { label: 'GPU Utilization', value: `${processingLoad.toFixed(0)}%`, sub: 'CUDA acceleration', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
          { label: 'Detections/sec', value: `${(42 + Math.sin(tick * 0.3) * 5).toFixed(0)}`, sub: 'Real-time inference', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
          { label: 'Model Accuracy', value: '96.8%', sub: 'mAP@50-95', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
        ].map(m => (
          <div key={m.label} className={`glass rounded-2xl p-5 border ${m.bg}`}>
            <div className="flex items-center justify-between mb-1">
              <Cpu className={`w-5 h-5 ${m.color}`} />
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            </div>
            <p className={`text-2xl font-bold ${m.color} mt-2`}>{m.value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{m.label}</p>
            <p className="text-xs text-slate-500">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="glass rounded-2xl overflow-hidden border border-slate-700/50">
        <div className="flex overflow-x-auto border-b border-slate-700/50">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-all border-b-2 ${activeTab === tab.id ? 'border-blue-500 text-blue-400 bg-blue-500/5' : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-700/30'}`}>
                <Icon className="w-4 h-4" />{tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {/* Adaptive Signal Timing */}
          {activeTab === 'signals' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-slate-200">Adaptive Signal Timing Engine</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Reinforcement learning continuously optimizes green phase durations</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors">
                  <RefreshCw className="w-4 h-4" />Retrain Model
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-400 border-b border-slate-700/50">
                      <th className="text-left pb-3">Junction</th>
                      <th className="text-right pb-3">Current Green</th>
                      <th className="text-right pb-3">AI Optimized</th>
                      <th className="text-right pb-3">Vehicle Density</th>
                      <th className="text-right pb-3">Efficiency</th>
                      <th className="text-right pb-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/30">
                    {ADAPTIVE_SIGNALS.map(s => (
                      <tr key={s.id} className="hover:bg-slate-700/20 transition-colors">
                        <td className="py-3.5">
                          <p className="font-medium text-slate-200">{s.location}</p>
                          <p className="text-xs text-slate-500">{s.id}</p>
                        </td>
                        <td className="text-right py-3.5 text-slate-300">{s.currentGreen}s</td>
                        <td className="text-right py-3.5">
                          <span className={`font-semibold ${s.saving > 0 ? 'text-green-400' : 'text-yellow-400'}`}>{s.optimizedGreen}s</span>
                          <span className={`text-xs ml-1 ${s.saving > 0 ? 'text-green-500' : 'text-yellow-500'}`}>
                            ({s.saving > 0 ? '-' : '+'}{Math.abs(s.saving)}s)
                          </span>
                        </td>
                        <td className="text-right py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 bg-slate-700 rounded-full h-1.5">
                              <div className="h-1.5 rounded-full bg-blue-500" style={{ width: `${Math.min(100, s.vehicles * 1.2)}%` }} />
                            </div>
                            <span className="text-slate-300 w-8">{s.vehicles}</span>
                          </div>
                        </td>
                        <td className="text-right py-3.5">
                          <span className={`font-semibold ${s.efficiency > 90 ? 'text-green-400' : s.efficiency > 75 ? 'text-yellow-400' : 'text-red-400'}`}>{s.efficiency}%</span>
                        </td>
                        <td className="text-right py-3.5">
                          <button className="text-xs bg-blue-600/20 text-blue-400 border border-blue-500/30 px-3 py-1 rounded-lg hover:bg-blue-600/40 transition-colors">
                            Apply
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Optimization score */}
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 flex items-center gap-4">
                <Brain className="w-8 h-8 text-green-400 flex-shrink-0" />
                <div>
                  <p className="text-green-400 font-semibold">RL Model Recommendation</p>
                  <p className="text-sm text-slate-300 mt-0.5">Applying AI-optimized timings across all 4 junctions would reduce average wait time by <span className="text-green-400 font-bold">23.7%</span> and improve overall throughput by <span className="text-green-400 font-bold">18.2%</span>.</p>
                </div>
                <button className="ml-auto flex-shrink-0 px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-sm font-medium">
                  Apply All
                </button>
              </div>
            </div>
          )}

          {/* Emergency Preemption */}
          {activeTab === 'emergency' && (
            <div className="space-y-4">
              <div className="mb-2">
                <h3 className="font-semibold text-slate-200">Emergency Vehicle Preemption System</h3>
                <p className="text-xs text-slate-400 mt-0.5">Real-time V2I communication clears green corridor for emergency vehicles</p>
              </div>
              <div className="grid gap-4">
                {EMERGENCY_QUEUE.map(ev => (
                  <div key={ev.id} className={`rounded-xl p-5 border ${ev.status === 'active' ? 'bg-red-500/10 border-red-500/30' : ev.status === 'queued' ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-slate-800/50 border-slate-700/30'}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${ev.status === 'active' ? 'bg-red-500/20' : 'bg-slate-700/50'}`}>
                          {ev.type === 'Ambulance' ? '🚑' : ev.type === 'Fire Truck' ? '🚒' : '🚓'}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-200">{ev.type}</p>
                          <p className="text-xs text-slate-400">{ev.plate} · {ev.location}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">ETA to Junction</p>
                        <p className={`text-xl font-bold ${ev.status === 'active' ? 'text-red-400' : 'text-slate-200'}`}>{ev.eta}</p>
                      </div>
                    </div>
                    {ev.status === 'active' && (
                      <div className="mt-4 bg-red-500/10 rounded-lg p-3">
                        <p className="text-xs text-red-400 font-semibold">🟢 GREEN CORRIDOR ACTIVE</p>
                        <p className="text-xs text-slate-400 mt-0.5">All signals on route cleared. Cross-traffic held. Path pre-cleared 800m ahead.</p>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-3">
                      <span className={`text-xs px-2 py-1 rounded-full border ${ev.status === 'active' ? 'bg-red-500/20 text-red-400 border-red-500/30' : ev.status === 'queued' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' : 'bg-slate-700 text-slate-400 border-slate-600'}`}>
                        Priority #{ev.priority} · {ev.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Wrong-Way Detection */}
          {activeTab === 'wrongway' && (
            <div className="space-y-4">
              <div className="mb-2">
                <h3 className="font-semibold text-slate-200">Wrong-Way Driver Detection</h3>
                <p className="text-xs text-slate-400 mt-0.5">Optical flow + trajectory prediction detects counter-flow vehicles in real time</p>
              </div>
              {WRONGWAY_ALERTS.map(w => (
                <div key={w.id} className="bg-red-900/20 border border-red-500/30 rounded-xl p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl bg-red-500/20 flex items-center justify-center text-3xl flex-shrink-0">⚠️</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-red-300">WRONG-WAY VEHICLE DETECTED</span>
                        <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full">{w.severity.toUpperCase()}</span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 text-sm">
                        <div><p className="text-xs text-slate-400">Camera</p><p className="text-slate-200">{w.camera}</p></div>
                        <div><p className="text-xs text-slate-400">Detected At</p><p className="text-slate-200">{w.time}</p></div>
                        <div><p className="text-xs text-slate-400">Plate (masked)</p><p className="text-slate-200 font-mono">{w.plate}</p></div>
                        <div><p className="text-xs text-slate-400">AI Confidence</p><p className="text-green-400 font-semibold">{w.confidence}%</p></div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-lg">{w.action}</span>
                        <button className="text-xs bg-blue-600/20 text-blue-400 border border-blue-500/30 px-3 py-1 rounded-lg hover:bg-blue-600/40">View Footage</button>
                        <button className="text-xs bg-slate-700 text-slate-300 px-3 py-1 rounded-lg hover:bg-slate-600">Dispatch Response</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30">
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-3">Detection Statistics (Last 24h)</p>
                <div className="grid grid-cols-4 gap-4 text-center">
                  {[['12', 'Total Detections', 'text-slate-200'], ['11', 'True Positives', 'text-green-400'], ['1', 'False Positives', 'text-yellow-400'], ['91.7%', 'Precision Rate', 'text-blue-400']].map(([v, l, c]) => (
                    <div key={l}><p className={`text-2xl font-bold ${c}`}>{v}</p><p className="text-xs text-slate-400 mt-0.5">{l}</p></div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Pedestrian Density */}
          {activeTab === 'pedestrian' && (
            <div className="space-y-4">
              <div className="mb-2">
                <h3 className="font-semibold text-slate-200">Pedestrian Density Scoring</h3>
                <p className="text-xs text-slate-400 mt-0.5">Computer vision counts and tracks pedestrians to dynamically adjust crossing timings</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {PEDESTRIAN_ZONES.map(z => (
                  <div key={z.zone} className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/30">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-medium text-slate-200">{z.zone}</p>
                        <p className="text-xs text-slate-400">{z.count} pedestrians detected</p>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-full border font-semibold" style={{ background: `${riskColor[z.risk]}22`, color: riskColor[z.risk], borderColor: `${riskColor[z.risk]}44` }}>
                        {z.risk.toUpperCase()}
                      </span>
                    </div>
                    <div className="relative h-3 bg-slate-700 rounded-full overflow-hidden mb-3">
                      <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                        style={{ width: `${z.density}%`, background: `linear-gradient(90deg, ${riskColor[z.risk]}99, ${riskColor[z.risk]})` }} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">Density: <span className="font-semibold text-slate-200">{z.density}%</span></span>
                    </div>
                    <div className="mt-3 bg-blue-500/10 border border-blue-500/20 rounded-lg p-2.5 flex items-center gap-2">
                      <Brain className="w-4 h-4 text-blue-400 flex-shrink-0" />
                      <p className="text-xs text-blue-300">{z.recommendation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* License Plate Anomalies */}
          {activeTab === 'plates' && (
            <div className="space-y-4">
              <div className="mb-2">
                <h3 className="font-semibold text-slate-200">License Plate Anomaly Flagging</h3>
                <p className="text-xs text-slate-400 mt-0.5">OCR + national database cross-matching flags stolen, expired, or blacklisted vehicles</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-400 border-b border-slate-700/50">
                      <th className="text-left pb-3">Plate Number</th>
                      <th className="text-left pb-3">Anomaly Type</th>
                      <th className="text-left pb-3">Camera</th>
                      <th className="text-left pb-3">Time</th>
                      <th className="text-right pb-3">Confidence</th>
                      <th className="text-right pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/30">
                    {PLATE_ANOMALIES.map(p => (
                      <tr key={p.plate} className="hover:bg-slate-700/20 transition-colors">
                        <td className="py-3.5 font-mono font-bold text-slate-200">{p.plate}</td>
                        <td className="py-3.5 text-slate-300">{p.type}</td>
                        <td className="py-3.5 text-slate-400">{p.camera}</td>
                        <td className="py-3.5 text-slate-400">{p.time}</td>
                        <td className="py-3.5 text-right">
                          <span className="text-green-400 font-semibold">{p.confidence}%</span>
                        </td>
                        <td className="py-3.5 text-right">
                          <span className={`text-xs px-2.5 py-1 rounded-full border ${statusBadge[p.status]}`}>{p.status.toUpperCase()}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex gap-3 mt-2">
                <button className="flex items-center gap-2 px-4 py-2 bg-red-600/20 text-red-400 border border-red-500/30 rounded-lg text-sm hover:bg-red-600/40 transition-colors">
                  <Shield className="w-4 h-4" />Export Alerts to Law Enforcement
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-slate-300 rounded-lg text-sm hover:bg-slate-600 transition-colors">
                  <Activity className="w-4 h-4" />View Full Log
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
