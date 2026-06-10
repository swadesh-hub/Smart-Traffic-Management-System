import { useState, useEffect } from 'react';
import { Cloud, Zap, Bus, Database, Wifi, RefreshCw, CheckCircle, XCircle, AlertCircle, Globe, Car } from 'lucide-react';

const WEATHER_DATA = {
  condition: 'Heavy Rain',
  temp: 24,
  humidity: 87,
  visibility: 1.2,
  windSpeed: 18,
  adjustments: [
    { junction: 'Main Junction North', original: 30, adjusted: 45, reason: 'Rain reduces visibility — extend green phase' },
    { junction: 'Highway Junction', original: 30, adjusted: 50, reason: 'Low visibility + wet roads — extend caution time' },
    { junction: 'City Center East', original: 30, adjusted: 38, reason: 'Pedestrian crossing time extended for rain' },
    { junction: 'Airport Road', original: 30, adjusted: 40, reason: 'High-speed zone — extra buffer for wet roads' },
  ],
};

const V2I_VEHICLES = [
  { id: 'AV001', type: 'Autonomous Sedan', manufacturer: 'Tesla Model 3', speed: 42, lat: 12.9716, lng: 77.5946, status: 'connected', messages: 1247, protocol: 'DSRC 5.9GHz' },
  { id: 'AV002', type: 'Connected SUV', manufacturer: 'Waymo Jaguar', speed: 38, lat: 12.9300, lng: 77.6100, status: 'connected', messages: 892, protocol: 'C-V2X' },
  { id: 'AV003', type: 'Smart Truck', manufacturer: 'TuSimple', speed: 55, lat: 12.9500, lng: 77.5800, status: 'intermittent', messages: 341, protocol: 'DSRC 5.9GHz' },
];

const TRANSIT_ROUTES = [
  { id: 'BUS-12A', vehicle: 'BMTC 12A', location: 'Main Junction North', passengers: 42, capacity: 60, delay: 3, priority: 'active', nextStop: 'City Centre' },
  { id: 'BUS-7B', vehicle: 'BMTC 7B', location: 'Highway Junction', passengers: 28, capacity: 60, delay: 0, priority: 'standby', nextStop: 'Airport Road' },
  { id: 'METRO-1', vehicle: 'Namma Metro Blue', location: 'City Center East', passengers: 210, capacity: 300, delay: 1, priority: 'active', nextStop: 'MG Road' },
];

const ERP_MODULES = [
  { name: 'Traffic Management System', status: 'connected', lastSync: '2s ago', dataPoints: '24,891', icon: '🚦' },
  { name: 'City Revenue Department', status: 'connected', lastSync: '5 min ago', dataPoints: '1,204', icon: '💰' },
  { name: 'Emergency Services (BWSSB)', status: 'connected', lastSync: '1s ago', dataPoints: '89', icon: '🚨' },
  { name: 'KSRTC Public Transit API', status: 'connected', lastSync: '30s ago', dataPoints: '6,721', icon: '🚌' },
  { name: 'BBMP Road Maintenance', status: 'degraded', lastSync: '12 min ago', dataPoints: '342', icon: '🔧' },
  { name: 'Pollution Control Board', status: 'connected', lastSync: '10s ago', dataPoints: '4,112', icon: '🌿' },
  { name: 'Smart City NOC', status: 'connected', lastSync: '3s ago', dataPoints: '15,003', icon: '🏙️' },
  { name: 'Incident Reporting System', status: 'error', lastSync: '45 min ago', dataPoints: '0', icon: '📋' },
];

const statusIcon: Record<string, JSX.Element> = {
  connected: <CheckCircle className="w-4 h-4 text-green-400" />,
  degraded: <AlertCircle className="w-4 h-4 text-yellow-400" />,
  error: <XCircle className="w-4 h-4 text-red-400" />,
};

export default function Integrations() {
  const [activeTab, setActiveTab] = useState<'weather' | 'v2i' | 'transit' | 'erp'>('weather');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick(p => p + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const tabs = [
    { id: 'weather', label: '🌧️ Weather-Aware Signals', icon: Cloud },
    { id: 'v2i', label: '🚗 V2I Readiness', icon: Wifi },
    { id: 'transit', label: '🚌 Transit Priority', icon: Bus },
    { id: 'erp', label: '🔗 ERP Sync', icon: Database },
  ] as const;

  const connectedCount = ERP_MODULES.filter(m => m.status === 'connected').length;

  return (
    <div className="space-y-6">
      {/* Integration status overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Weather API', value: 'Live', icon: '🌧️', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
          { label: 'V2I Vehicles', value: `${V2I_VEHICLES.filter(v => v.status === 'connected').length}/${V2I_VEHICLES.length}`, icon: '📡', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
          { label: 'Transit Lines', value: `${TRANSIT_ROUTES.filter(r => r.priority === 'active').length} active`, icon: '🚌', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
          { label: 'ERP Services', value: `${connectedCount}/${ERP_MODULES.length}`, icon: '🔗', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
        ].map(m => (
          <div key={m.label} className={`glass rounded-2xl p-5 border ${m.bg}`}>
            <div className="text-3xl mb-2">{m.icon}</div>
            <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{m.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="glass rounded-2xl overflow-hidden border border-slate-700/50">
        <div className="flex overflow-x-auto border-b border-slate-700/50">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-all border-b-2 ${activeTab === tab.id ? 'border-blue-500 text-blue-400 bg-blue-500/5' : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-700/30'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Weather-Aware Signals */}
          {activeTab === 'weather' && (
            <div className="space-y-5">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Weather status card */}
                <div className="bg-gradient-to-br from-blue-900/40 to-slate-800/50 rounded-2xl p-6 border border-blue-500/20">
                  <div className="flex items-start gap-4">
                    <div className="text-5xl">🌧️</div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-100">{WEATHER_DATA.condition}</h3>
                      <p className="text-slate-400 text-sm mt-0.5">OpenWeatherMap API — Live Data</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-5">
                    {[
                      ['🌡️ Temperature', `${WEATHER_DATA.temp}°C`],
                      ['💧 Humidity', `${WEATHER_DATA.humidity}%`],
                      ['👁️ Visibility', `${WEATHER_DATA.visibility} km`],
                      ['💨 Wind Speed', `${WEATHER_DATA.windSpeed} km/h`],
                    ].map(([l, v]) => (
                      <div key={l as string} className="bg-slate-800/40 rounded-lg p-3">
                        <p className="text-xs text-slate-400">{l}</p>
                        <p className="font-semibold text-slate-200 mt-0.5">{v}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <p className="text-xs text-yellow-400 font-semibold">⚠️ Weather Impact Alert</p>
                    <p className="text-xs text-slate-300 mt-0.5">Heavy rain detected. Signal durations automatically adjusted for safety.</p>
                  </div>
                </div>

                {/* Signal adjustments */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-slate-300 text-sm">Auto-Adjusted Signal Timings</h4>
                  {WEATHER_DATA.adjustments.map(a => (
                    <div key={a.junction} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-slate-200">{a.junction}</p>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-slate-400 line-through">{a.original}s</span>
                          <span className="text-yellow-400 font-bold">→ {a.adjusted}s</span>
                          <span className="text-xs text-yellow-400">+{a.adjusted - a.original}s</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500">{a.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* V2I Readiness */}
          {activeTab === 'v2i' && (
            <div className="space-y-4">
              <div className="mb-2">
                <h3 className="font-semibold text-slate-200">Vehicle-to-Infrastructure (V2I) Readiness</h3>
                <p className="text-xs text-slate-400 mt-0.5">Connected & autonomous vehicles communicating with our signal network</p>
              </div>
              <div className="grid gap-4">
                {V2I_VEHICLES.map(v => (
                  <div key={v.id} className={`rounded-xl p-5 border ${v.status === 'connected' ? 'bg-green-500/5 border-green-500/20' : 'bg-yellow-500/5 border-yellow-500/20'}`}>
                    <div className="flex items-start gap-4">
                      <div className="text-3xl">🚗</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <p className="font-semibold text-slate-200">{v.manufacturer}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${v.status === 'connected' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'}`}>
                            {v.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mb-3">{v.type} · {v.protocol}</p>
                        <div className="grid grid-cols-3 gap-3 text-sm">
                          <div><p className="text-xs text-slate-400">Speed</p><p className="font-medium text-slate-200">{v.speed} km/h</p></div>
                          <div><p className="text-xs text-slate-400">Messages</p><p className="font-medium text-slate-200">{v.messages.toLocaleString()}</p></div>
                          <div><p className="text-xs text-slate-400">Vehicle ID</p><p className="font-mono text-slate-200">{v.id}</p></div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="w-3 h-3 rounded-full animate-pulse ml-auto" style={{ background: v.status === 'connected' ? '#10b981' : '#f59e0b' }} />
                        <p className="text-xs text-slate-400 mt-2">Live</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
                <p className="font-semibold text-purple-300 text-sm">V2I Network Statistics</p>
                <div className="grid grid-cols-4 gap-4 mt-3 text-center">
                  {[['2,480', 'Total Messages/min'], ['99.2%', 'Packet Delivery Rate'], ['4.2ms', 'Avg Latency'], ['DSRC + C-V2X', 'Protocols Active']].map(([v, l]) => (
                    <div key={l}><p className="text-xl font-bold text-purple-400">{v}</p><p className="text-xs text-slate-400 mt-0.5">{l}</p></div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Transit Priority */}
          {activeTab === 'transit' && (
            <div className="space-y-4">
              <div className="mb-2">
                <h3 className="font-semibold text-slate-200">Public Transit Signal Priority</h3>
                <p className="text-xs text-slate-400 mt-0.5">BMTC buses and Namma Metro receive green light priority to reduce delays</p>
              </div>
              <div className="grid gap-4">
                {TRANSIT_ROUTES.map(r => (
                  <div key={r.id} className={`rounded-xl p-5 border ${r.priority === 'active' ? 'bg-green-500/5 border-green-500/20' : 'bg-slate-800/50 border-slate-700/30'}`}>
                    <div className="flex items-start gap-4">
                      <div className="text-3xl">{r.vehicle.includes('Metro') ? '🚇' : '🚌'}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <p className="font-semibold text-slate-200">{r.vehicle}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${r.priority === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-slate-700 text-slate-400 border-slate-600'}`}>
                            {r.priority === 'active' ? '🟢 PRIORITY ACTIVE' : 'STANDBY'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">At: {r.location} → Next: {r.nextStop}</p>
                        <div className="mt-3 flex items-center gap-4">
                          <div className="flex-1">
                            <div className="flex justify-between text-xs text-slate-400 mb-1">
                              <span>Passenger Load</span>
                              <span>{r.passengers}/{r.capacity}</span>
                            </div>
                            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                              <div className="h-2 rounded-full transition-all"
                                style={{ width: `${(r.passengers / r.capacity) * 100}%`, background: r.passengers / r.capacity > 0.8 ? '#ef4444' : '#10b981' }} />
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-slate-400">Delay</p>
                            <p className={`font-bold ${r.delay === 0 ? 'text-green-400' : r.delay < 3 ? 'text-yellow-400' : 'text-red-400'}`}>
                              {r.delay === 0 ? 'On Time' : `+${r.delay} min`}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ERP Sync */}
          {activeTab === 'erp' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-slate-200">Municipal ERP Integration</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Real-time data exchange with city governance systems</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-lg text-sm hover:bg-blue-600/40">
                  <RefreshCw className="w-4 h-4" />Force Sync All
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {ERP_MODULES.map(m => (
                  <div key={m.name} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30 flex items-center gap-4">
                    <div className="text-2xl flex-shrink-0">{m.icon}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-200 text-sm truncate">{m.name}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-slate-400">Synced: {m.lastSync}</span>
                        <span className="text-xs text-slate-500">{m.dataPoints} records</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0">{statusIcon[m.status]}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-4 mt-4">
                {[['46,112', 'Total Data Points Synced', 'text-blue-400'], ['99.1%', 'Uptime (30 days)', 'text-green-400'], ['1.2 GB', 'Data Exchanged Today', 'text-purple-400']].map(([v, l, c]) => (
                  <div key={l} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30 text-center">
                    <p className={`text-2xl font-bold ${c}`}>{v}</p>
                    <p className="text-xs text-slate-400 mt-1">{l}</p>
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
