
import { LayoutDashboard, Film, TrendingUp, Settings, AlertTriangle, Video, Activity, Map, Brain, Globe, Camera } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SidebarProps {
  activePage: string;
  onPageChange: (page: string) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Live Monitor', icon: LayoutDashboard },
  { id: 'map', label: 'City Map', icon: Map },
  { id: 'ai', label: 'AI & Innovation', icon: Brain },
  { id: 'live', label: 'Video Analysis', icon: Film },
  { id: 'cameras', label: 'Cameras', icon: Camera },
  { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  { id: 'emergency', label: 'Emergency', icon: AlertTriangle },
  { id: 'integrations', label: 'Integrations', icon: Globe },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onPageChange }) => {
  return (
    <div className="w-64 glass h-screen fixed left-0 top-0 flex flex-col border-r border-slate-700/50">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Activity className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold gradient-text">TrafficAI</h1>
            <p className="text-xs text-slate-400">Smart City Platform</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-700/50'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="font-medium text-sm">{item.label}</span>
              {item.id === 'ai' && (
                <span className="ml-auto text-xs bg-purple-500/30 text-purple-300 px-1.5 py-0.5 rounded-full">NEW</span>
              )}
              {item.id === 'map' && (
                <span className="ml-auto text-xs bg-blue-500/30 text-blue-300 px-1.5 py-0.5 rounded-full">NEW</span>
              )}
              {item.id === 'integrations' && (
                <span className="ml-auto text-xs bg-green-500/30 text-green-300 px-1.5 py-0.5 rounded-full">NEW</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700/50">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
            <div className="w-3 h-3 rounded-full bg-white/80" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-200">System Active</p>
            <p className="text-xs text-slate-400">All systems operational</p>
          </div>
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse flex-shrink-0"></div>
        </div>
      </div>
    </div>
  );
};

