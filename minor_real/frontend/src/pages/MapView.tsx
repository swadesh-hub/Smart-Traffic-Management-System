import { useState, useEffect, useRef } from 'react';
import { MapPin, Layers, Thermometer, TrendingUp, Radio, RefreshCw, Eye, EyeOff, Navigation, AlertCircle, Zap } from 'lucide-react';

// Simulated city data — Bengaluru intersections
const SIGNAL_NODES = [
  { id: 'S1', lat: 12.9716, lng: 77.5946, name: 'Main Junction North', status: 'green', vehicles: 42, congestion: 35 },
  { id: 'S2', lat: 12.9177, lng: 77.6238, name: 'Main Junction South', status: 'red', vehicles: 78, congestion: 82 },
  { id: 'S3', lat: 12.9352, lng: 77.6245, name: 'City Center East', status: 'yellow', vehicles: 55, congestion: 60 },
  { id: 'S4', lat: 12.9609, lng: 77.6387, name: 'Airport Road', status: 'green', vehicles: 20, congestion: 22 },
  { id: 'S5', lat: 12.9850, lng: 77.5533, name: 'Ring Road West', status: 'red', vehicles: 95, congestion: 91 },
  { id: 'S6', lat: 12.9000, lng: 77.5800, name: 'Highway Junction', status: 'green', vehicles: 30, congestion: 28 },
];

const INCIDENTS = [
  { id: 'I1', lat: 12.9500, lng: 77.6100, type: 'accident', severity: 'high', desc: 'Multi-vehicle collision', time: '2 min ago' },
  { id: 'I2', lat: 12.9300, lng: 77.5900, type: 'congestion', severity: 'medium', desc: 'Heavy congestion detected', time: '8 min ago' },
  { id: 'I3', lat: 12.9700, lng: 77.6300, type: 'roadwork', severity: 'low', desc: 'Lane closure - road work', time: '15 min ago' },
  { id: 'I4', lat: 12.9100, lng: 77.6000, type: 'wrongway', severity: 'critical', desc: 'Wrong-way driver alert!', time: '1 min ago' },
];

const FORECASTS = [
  { zone: 'North Corridor', current: 42, predicted: 78, trend: 'up', time: '30 min' },
  { zone: 'South Ring', current: 82, predicted: 55, trend: 'down', time: '30 min' },
  { zone: 'East Bypass', current: 60, predicted: 70, trend: 'up', time: '30 min' },
  { zone: 'West Highway', current: 91, predicted: 65, trend: 'down', time: '30 min' },
  { zone: 'City Center', current: 55, predicted: 88, trend: 'up', time: '30 min' },
];

const statusColor: Record<string, string> = { green: '#10b981', yellow: '#f59e0b', red: '#ef4444' };
const severityColor: Record<string, string> = { critical: '#dc2626', high: '#ef4444', medium: '#f59e0b', low: '#3b82f6' };
const incidentIcon: Record<string, string> = { accident: '💥', congestion: '🚗', roadwork: '🚧', wrongway: '⚠️' };

export default function MapView() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedNode, setSelectedNode] = useState<typeof SIGNAL_NODES[0] | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<typeof INCIDENTS[0] | null>(null);
  const [layers, setLayers] = useState({ heatmap: true, signals: true, incidents: true, forecast: false });
  const [mapMode, setMapMode] = useState<'realtime' | 'forecast'>('realtime');
  const [animTick, setAnimTick] = useState(0);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // Animate heatmap
  useEffect(() => {
    const timer = setInterval(() => setAnimTick(t => t + 1), 100);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Draw dark map base
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);

    // Draw grid roads
    ctx.strokeStyle = 'rgba(30,41,59,0.9)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Draw main roads
    const roads = [
      { x1: 0, y1: H / 2, x2: W, y2: H / 2 },
      { x1: W / 2, y1: 0, x2: W / 2, y2: H },
      { x1: 0, y1: H / 3, x2: W, y2: H / 3 },
      { x1: W / 3, y1: 0, x2: W / 3, y2: H },
      { x1: 0, y1: (2 * H) / 3, x2: W, y2: (2 * H) / 3 },
      { x1: (2 * W) / 3, y1: 0, x2: (2 * W) / 3, y2: H },
      // Diagonal
      { x1: 0, y1: 0, x2: W, y2: H },
      { x1: W, y1: 0, x2: 0, y2: H },
    ];
    roads.forEach(r => {
      ctx.strokeStyle = 'rgba(51,65,85,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(r.x1, r.y1); ctx.lineTo(r.x2, r.y2); ctx.stroke();
    });

    // Helper: lat/lng to canvas coords
    const latMin = 12.88, latMax = 13.0, lngMin = 77.53, lngMax = 77.65;
    const toX = (lng: number) => ((lng - lngMin) / (lngMax - lngMin)) * W;
    const toY = (lat: number) => ((latMax - lat) / (latMax - latMin)) * H;

    // Draw heatmap blobs
    if (layers.heatmap) {
      SIGNAL_NODES.forEach(node => {
        const cx = toX(node.lng);
        const cy = toY(node.lat);
        const r = 60 + node.congestion * 0.5;
        const pulse = Math.sin(animTick * 0.08) * 0.15;
        const alpha = 0.3 + node.congestion / 300 + pulse;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        if (node.congestion > 70) {
          grad.addColorStop(0, `rgba(239,68,68,${alpha + 0.1})`);
          grad.addColorStop(0.5, `rgba(234,179,8,${alpha * 0.6})`);
          grad.addColorStop(1, 'rgba(239,68,68,0)');
        } else if (node.congestion > 40) {
          grad.addColorStop(0, `rgba(234,179,8,${alpha + 0.1})`);
          grad.addColorStop(0.5, `rgba(234,179,8,${alpha * 0.4})`);
          grad.addColorStop(1, 'rgba(234,179,8,0)');
        } else {
          grad.addColorStop(0, `rgba(16,185,129,${alpha + 0.1})`);
          grad.addColorStop(0.5, `rgba(16,185,129,${alpha * 0.4})`);
          grad.addColorStop(1, 'rgba(16,185,129,0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Draw signal nodes
    if (layers.signals) {
      SIGNAL_NODES.forEach(node => {
        const cx = toX(node.lng);
        const cy = toY(node.lat);
        const pulse = Math.sin(animTick * 0.1 + node.lat) * 3;
        // Outer glow ring
        ctx.beginPath();
        ctx.arc(cx, cy, 18 + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = `${statusColor[node.status]}40`;
        ctx.lineWidth = 6;
        ctx.stroke();
        // Node circle
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fillStyle = statusColor[node.status];
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Label
        ctx.fillStyle = '#f1f5f9';
        ctx.font = 'bold 10px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(node.id, cx, cy + 28);
      });
    }

    // Draw incidents
    if (layers.incidents) {
      INCIDENTS.forEach(inc => {
        const cx = toX(inc.lng);
        const cy = toY(inc.lat);
        const blink = Math.sin(animTick * 0.15) > 0;
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fillStyle = blink && inc.severity === 'critical' ? '#dc2626' : `${severityColor[inc.severity]}aa`;
        ctx.fill();
        ctx.strokeStyle = severityColor[inc.severity];
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(incidentIcon[inc.type], cx, cy + 5);
      });
    }

    // Forecast mode overlay
    if (mapMode === 'forecast' && layers.forecast) {
      ctx.fillStyle = 'rgba(139,92,246,0.08)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(139,92,246,0.9)';
      ctx.font = 'bold 13px Inter';
      ctx.textAlign = 'left';
      ctx.fillText('🔮 ML Forecast Mode Active', 16, 24);
    }
  }, [animTick, layers, mapMode]);

  const toggleLayer = (key: keyof typeof layers) => setLayers(l => ({ ...l, [key]: !l[key] }));

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setMapMode('realtime')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mapMode === 'realtime' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'}`}
          >
            <Radio className="w-4 h-4 inline mr-2" />Real-Time
          </button>
          <button
            onClick={() => { setMapMode('forecast'); setLayers(l => ({ ...l, forecast: true })); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${mapMode === 'forecast' ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30' : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'}`}
          >
            <TrendingUp className="w-4 h-4 inline mr-2" />ML Forecast
          </button>
        </div>
        <div className="flex gap-2">
          {(Object.keys(layers) as Array<keyof typeof layers>).map(key => (
            <button key={key} onClick={() => toggleLayer(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all
                ${layers[key] ? 'bg-slate-600 text-white' : 'bg-slate-800 text-slate-500'}`}>
              {layers[key] ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              {key.charAt(0).toUpperCase() + key.slice(1)}
            </button>
          ))}
          <button onClick={() => setLastRefresh(new Date())}
            className="px-3 py-1.5 rounded-lg text-xs bg-slate-700 text-slate-300 hover:bg-slate-600 flex items-center gap-1.5">
            <RefreshCw className="w-3 h-3" />Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Map Canvas */}
        <div className="xl:col-span-3 glass rounded-2xl overflow-hidden border border-slate-700/50 relative">
          <div className="p-4 border-b border-slate-700/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-400" />
              <span className="font-semibold text-slate-200">Live City Traffic Map — Bengaluru</span>
              <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-0.5 rounded-full ml-2">● LIVE</span>
            </div>
            <span className="text-xs text-slate-500">Updated: {lastRefresh.toLocaleTimeString()}</span>
          </div>
          <div className="relative" style={{ height: '520px' }}>
            <canvas ref={canvasRef} width={900} height={520} className="w-full h-full object-cover cursor-crosshair" />
            {/* Legend */}
            <div className="absolute bottom-4 left-4 glass rounded-xl p-3 space-y-1.5 border border-slate-700/50">
              <p className="text-xs font-semibold text-slate-300 mb-2">Legend</p>
              {[['#10b981', 'Low Congestion'], ['#f59e0b', 'Moderate'], ['#ef4444', 'Heavy'], ['#8b5cf6', 'Forecast Zone']].map(([c, l]) => (
                <div key={l} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: c }} />
                  <span className="text-xs text-slate-400">{l}</span>
                </div>
              ))}
            </div>
            {/* Coordinate overlay */}
            <div className="absolute top-4 right-4 glass rounded-lg px-3 py-2 border border-slate-700/50">
              <p className="text-xs text-slate-400"><Navigation className="w-3 h-3 inline mr-1" />12.9716° N, 77.5946° E</p>
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="xl:col-span-1 space-y-4">
          {/* Signal Status */}
          <div className="glass rounded-2xl p-4 border border-slate-700/50">
            <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-400" />Signal Network
            </h3>
            <div className="space-y-2">
              {SIGNAL_NODES.map(node => (
                <button key={node.id} onClick={() => setSelectedNode(selectedNode?.id === node.id ? null : node)}
                  className={`w-full text-left p-2.5 rounded-lg transition-all text-xs border ${selectedNode?.id === node.id ? 'bg-blue-600/20 border-blue-500/50' : 'bg-slate-800/50 border-slate-700/30 hover:bg-slate-700/50'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-slate-200">{node.id}</span>
                    <div className="w-2 h-2 rounded-full" style={{ background: statusColor[node.status] }} />
                  </div>
                  <p className="text-slate-400 truncate">{node.name}</p>
                  <div className="flex gap-2 mt-1">
                    <span className="text-slate-300">{node.vehicles} vehicles</span>
                    <span className={node.congestion > 70 ? 'text-red-400' : node.congestion > 40 ? 'text-yellow-400' : 'text-green-400'}>{node.congestion}% congestion</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Incidents */}
          <div className="glass rounded-2xl p-4 border border-slate-700/50">
            <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400" />Active Incidents
            </h3>
            <div className="space-y-2">
              {INCIDENTS.map(inc => (
                <button key={inc.id} onClick={() => setSelectedIncident(selectedIncident?.id === inc.id ? null : inc)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs border transition-all ${selectedIncident?.id === inc.id ? 'bg-red-600/20 border-red-500/50' : 'bg-slate-800/50 border-slate-700/30 hover:bg-slate-700/50'}`}>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span>{incidentIcon[inc.type]}</span>
                    <span className="font-medium text-slate-200 flex-1 truncate">{inc.desc}</span>
                    <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: `${severityColor[inc.severity]}22`, color: severityColor[inc.severity], border: `1px solid ${severityColor[inc.severity]}44` }}>
                      {inc.severity}
                    </span>
                  </div>
                  <p className="text-slate-500">{inc.time}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ML Forecast Panel */}
      <div className="glass rounded-2xl p-6 border border-slate-700/50">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
            <TrendingUp className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-200">ML-Predicted Traffic Forecasting</h3>
            <p className="text-xs text-slate-400">LSTM neural network predictions — next 30 minutes</p>
          </div>
          <span className="ml-auto text-xs bg-purple-500/20 text-purple-400 border border-purple-500/30 px-3 py-1 rounded-full">Model Accuracy: 94.2%</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {FORECASTS.map(f => (
            <div key={f.zone} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30">
              <p className="text-xs text-slate-400 mb-2 truncate">{f.zone}</p>
              <div className="flex items-end gap-2 mb-2">
                <span className="text-2xl font-bold text-slate-100">{f.predicted}%</span>
                <span className={`text-xs mb-1 flex items-center gap-0.5 ${f.trend === 'up' ? 'text-red-400' : 'text-green-400'}`}>
                  {f.trend === 'up' ? '▲' : '▼'} {Math.abs(f.predicted - f.current)}%
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-1.5">
                <div className="h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${f.predicted}%`, background: f.predicted > 70 ? '#ef4444' : f.predicted > 40 ? '#f59e0b' : '#10b981' }} />
              </div>
              <p className="text-xs text-slate-500 mt-1.5">Now: {f.current}%</p>
            </div>
          ))}
        </div>
      </div>

      {/* Selected node detail */}
      {selectedNode && (
        <div className="glass rounded-2xl p-6 border border-blue-500/30 bg-blue-500/5">
          <h3 className="font-semibold text-blue-300 mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4" />{selectedNode.name} — Signal Detail
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><p className="text-slate-400 text-xs">Status</p><p className="font-semibold" style={{ color: statusColor[selectedNode.status] }}>{selectedNode.status.toUpperCase()}</p></div>
            <div><p className="text-slate-400 text-xs">Vehicles</p><p className="font-semibold text-slate-200">{selectedNode.vehicles}</p></div>
            <div><p className="text-slate-400 text-xs">Congestion</p><p className="font-semibold text-slate-200">{selectedNode.congestion}%</p></div>
            <div><p className="text-slate-400 text-xs">Coordinates</p><p className="font-semibold text-slate-200">{selectedNode.lat.toFixed(4)}°N, {selectedNode.lng.toFixed(4)}°E</p></div>
          </div>
        </div>
      )}
    </div>
  );
}
