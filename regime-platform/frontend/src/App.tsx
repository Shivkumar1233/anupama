import React, { useState } from 'react';
import { Activity, BarChart2, BookOpen, Bell, TrendingUp, Layers, Home } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import StrategyPage from './pages/StrategyPage';
import BacktestPage from './pages/BacktestPage';
import RegimePage from './pages/RegimePage';
import PatternPage from './pages/PatternPage';
import MonitoringPage from './pages/MonitoringPage';

type Page = 'dashboard' | 'strategy' | 'backtest' | 'regime' | 'patterns' | 'monitoring';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'strategy', label: 'Strategy Builder', icon: BookOpen },
  { id: 'backtest', label: 'Backtesting', icon: BarChart2 },
  { id: 'regime', label: 'Regime Detector', icon: TrendingUp },
  { id: 'patterns', label: 'Pattern Library', icon: Layers },
  { id: 'monitoring', label: 'Monitoring', icon: Bell },
] as const;

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={setPage} />;
      case 'strategy': return <StrategyPage />;
      case 'backtest': return <BacktestPage />;
      case 'regime': return <RegimePage />;
      case 'patterns': return <PatternPage />;
      case 'monitoring': return <MonitoringPage />;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, flexShrink: 0, background: 'var(--bg2)',
        borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column'
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={18} color="var(--accent)" />
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', fontFamily: 'var(--mono)' }}>REGIME</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--mono)', letterSpacing: '0.1em' }}>PLATFORM v1.0</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: '8px 8px', flex: 1 }}>
          {NAV.map(item => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id as Page)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 9,
                  width: '100%', padding: '8px 10px', borderRadius: 5,
                  background: active ? 'rgba(59,130,246,0.12)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text2)',
                  border: active ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
                  fontSize: 13, fontWeight: active ? 500 : 400,
                  marginBottom: 2, transition: 'all 0.15s', textAlign: 'left', cursor: 'pointer'
                }}
              >
                <Icon size={15} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>
          RESEARCH GRADE MVP
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: 'auto', background: 'var(--bg)' }}>
        {renderPage()}
      </main>
    </div>
  );
}
