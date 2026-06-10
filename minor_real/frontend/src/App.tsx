import { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DashboardPage } from './pages/Dashboard';
import { LiveMonitoring } from './pages/LiveMonitoring';
import Analytics from './pages/Analytics';
import Emergency from './pages/Emergency';
import Settings from './pages/Settings';
import CameraManagement from './pages/CameraManagement';
import MapView from './pages/MapView';
import AIInnovation from './pages/AIInnovation';
import Integrations from './pages/Integrations';

function App() {
  const [activePage, setActivePage] = useState('dashboard');

  const pageConfig: Record<string, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Live Intersection Monitor',
      subtitle: '4-way real-time traffic monitoring and intelligent signal control',
    },
    map: {
      title: '🗺️ City Traffic Map',
      subtitle: 'Live congestion heatmap, incident pins, signal network & ML-predicted traffic forecasting',
    },
    ai: {
      title: '🤖 AI & Innovation',
      subtitle: 'Adaptive signals, emergency preemption, wrong-way detection & plate anomaly flagging',
    },
    live: {
      title: 'Video Analysis',
      subtitle: 'Upload and process traffic videos',
    },
    cameras: {
      title: '🎥 Camera Management',
      subtitle: 'PTZ control, night mode, 360° stitching & object classification',
    },
    analytics: {
      title: '📊 Analytics',
      subtitle: 'Traffic fingerprints, CO₂ estimator, dwell time & origin-destination flow diagrams',
    },
    emergency: {
      title: '🚨 Emergency & Safety',
      subtitle: 'Severity-tiered alerts, dispatch suggestions & camera blackout failover',
    },
    integrations: {
      title: '🌐 Integrations',
      subtitle: 'Weather-aware signals, V2I readiness, transit priority & municipal ERP sync',
    },
    settings: {
      title: 'Settings',
      subtitle: 'System configuration and preferences',
    },
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'map':
        return <MapView />;
      case 'ai':
        return <AIInnovation />;
      case 'live':
        return <LiveMonitoring />;
      case 'cameras':
        return <CameraManagement />;
      case 'analytics':
        return <Analytics />;
      case 'emergency':
        return <Emergency />;
      case 'integrations':
        return <Integrations />;
      case 'settings':
        return <Settings />;
      default:
        return <DashboardPage />;
    }
  };

  const currentPage = pageConfig[activePage] || pageConfig['dashboard'];

  return (
    <div className="min-h-screen animated-gradient">
      {/* Sidebar */}
      <Sidebar activePage={activePage} onPageChange={setActivePage} />

      {/* Main Content */}
      <div className="ml-64">
        <Header title={currentPage.title} subtitle={currentPage.subtitle} />
        
        <main className="p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default App;
