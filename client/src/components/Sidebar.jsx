import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Server, Sparkles, Bell, Lightbulb,
  BrainCircuit, TrendingUp, FlaskConical, GitBranch,
  Sliders, Flame, GitCompare, DollarSign, FileText,
  Settings as SettingsIcon, Microscope, Cpu, Sun, Moon, X,
  ShieldCheck, Crosshair
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { FLEET_REACTORS } from '../data/cvdAiData';

// Watt Grouped Nav Structure
const navGroups = [
  {
    group: 'MONITOR',
    items: [
      { name: 'Dashboard',                path: '/dashboard',         icon: LayoutDashboard },
      { name: 'Reactors',                 path: '/live-monitoring',   icon: Server },
      { name: 'Anomalies',                path: '/early-warning',     icon: Bell },
      { name: 'Quality Intelligence',     path: '/growth-analytics',  icon: Sparkles },
      { name: 'Digital Twin',             path: '/digital-twin',      icon: GitBranch },
    ],
  },
  {
    group: 'OPTIMIZE',
    items: [
      { name: 'Recommendations',          path: '/recommendations',   icon: Lightbulb },
      { name: 'Batch Decisions',          path: '/batch-decisions',   icon: BrainCircuit },
      { name: 'Simulator',                path: '/simulator',         icon: Sliders },
      { name: 'Defect Prediction',        path: '/defect-prediction', icon: TrendingUp },
      { name: 'HPHT Intelligence',        path: '/hpht-intelligence', icon: Flame },
    ],
  },
  {
    group: 'MANAGE',
    items: [
      { name: 'Batch Comparison',         path: '/batch-comparison',  icon: GitCompare },
      { name: 'Cost Intelligence',        path: '/financial-impact',  icon: DollarSign },
      { name: 'Reports',                  path: '/reports',           icon: FileText },
      { name: 'Seed Quality Management',  path: '/seed-quality',      icon: ShieldCheck },
      { name: 'Defect Counting & Analysis', path: '/defect-counting', icon: Crosshair },
      { name: 'Traceability & Seeds',     path: '/traceability',      icon: Microscope },
      { name: 'Root Cause Analysis',      path: '/root-cause-analysis', icon: FlaskConical },
      { name: 'Settings',                 path: '/settings',          icon: SettingsIcon },
    ],
  },
];

function NavItem({ item, onClose }) {
  return (
    <NavLink
      to={item.path}
      onClick={onClose}
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '9px',
        padding: '7px 10px',
        borderRadius: '7px',
        fontSize: '13px',
        fontWeight: isActive ? 500 : 400,
        color: isActive ? 'var(--cvd-gold)' : 'var(--cvd-charcoal)',
        background: isActive ? 'var(--cvd-ivory)' : 'transparent',
        textDecoration: 'none',
        letterSpacing: '-0.01em',
        transition: 'background 0.15s ease, color 0.15s ease',
      })}
    >
      {({ isActive }) => (
        <>
          <item.icon
            style={{
              width: 14,
              height: 14,
              flexShrink: 0,
              color: isActive ? 'var(--cvd-gold)' : 'var(--cvd-muted)',
            }}
            strokeWidth={isActive ? 2 : 1.6}
          />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {item.name}
          </span>
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({ onClose }) {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const activeCount = FLEET_REACTORS.filter(r => r.status === 'ACTIVE').length;
  const criticalCount = FLEET_REACTORS.filter(r => r.status === 'CRITICAL' || r.status === 'WARNING').length;

  return (
    <aside style={{
      width: '232px',
      borderRight: '1px solid var(--cvd-border)',
      background: 'var(--cvd-surface)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      overflow: 'hidden',
    }}>
      {/* Brand Block: padding 18px 16px 16px */}
      <div style={{
        padding: '18px 16px 16px',
        borderBottom: '1px solid var(--cvd-border)',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Brand mark: 32px square, radius 8px, charcoal background, gold icon */}
          <div style={{
            width: 32,
            height: 32,
            background: 'var(--cvd-charcoal)',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Cpu style={{ width: 16, height: 16, color: 'var(--cvd-gold)' }} strokeWidth={1.8} />
          </div>
          <div>
            {/* Brand wordmark: 14px, 700, -0.03em */}
            <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--cvd-charcoal)', lineHeight: 1 }}>
              Seedsight
            </div>
            {/* Subtitle: 9px UPPERCASE */}
            <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--cvd-muted)', marginTop: 3 }}>
              Reactor Intelligence
            </div>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="md:hidden" style={{
            width: 26, height: 26, borderRadius: 6, border: 'none',
            background: 'var(--cvd-paper)', color: 'var(--cvd-muted)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}>
            <X style={{ width: 13, height: 13 }} />
          </button>
        )}
      </div>

      {/* 2-Column Live Stats Strip: Online, Alerts, Power, Live */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1px',
        background: 'var(--cvd-border)',
        borderBottom: '1px solid var(--cvd-border)',
        flexShrink: 0,
      }}>
        <div style={{ background: 'var(--cvd-surface)', padding: '7px 12px' }}>
          <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-muted)' }}>
            Online
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--cvd-charcoal)', fontFamily: 'var(--font-mono)', marginTop: 1 }}>
            {activeCount} / {FLEET_REACTORS.length}
          </div>
        </div>
        <div style={{ background: 'var(--cvd-surface)', padding: '7px 12px' }}>
          <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-muted)' }}>
            Alerts
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: criticalCount > 0 ? 'var(--status-amber)' : 'var(--status-green)', fontFamily: 'var(--font-mono)', marginTop: 1 }}>
            {criticalCount}
          </div>
        </div>
        <div style={{ background: 'var(--cvd-surface)', padding: '7px 12px' }}>
          <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-muted)' }}>
            Power
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--cvd-charcoal)', fontFamily: 'var(--font-mono)', marginTop: 1 }}>
            57.2 kW
          </div>
        </div>
        <div style={{ background: 'var(--cvd-surface)', padding: '7px 12px' }}>
          <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-muted)' }}>
            Live
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--status-green)', fontFamily: 'var(--font-mono)', marginTop: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--status-green)' }} /> Active
          </div>
        </div>
      </div>

      {/* Grouped Nav: Monitor, Optimize, Manage */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '10px 0', scrollbarWidth: 'none' }}>
        <style>{`nav::-webkit-scrollbar{display:none}`}</style>
        {navGroups.map((grp) => (
          <div key={grp.group} style={{ marginBottom: 12 }}>
            {/* Group Label: 9px, 600, 0.12em UPPERCASE, muted at 60% opacity, padding 10px 16px 5px */}
            <div style={{
              padding: '8px 16px 4px',
              fontSize: 9,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: 'var(--cvd-muted)',
              opacity: 0.8,
            }}>
              {grp.group}
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
              {grp.items.map(item => (
                <li key={item.name}>
                  <NavItem item={item} onClose={onClose} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer with Status Dot & Theme Toggle */}
      <div style={{
        borderTop: '1px solid var(--cvd-border)',
        padding: '10px 14px',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--cvd-paper)',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--status-green)', display: 'block', flexShrink: 0 }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--cvd-charcoal)' }}>
              All systems online
            </span>
          </div>
          <div style={{ fontSize: 9.5, color: 'var(--cvd-muted)', marginTop: 2, paddingLeft: 12, fontFamily: 'var(--font-mono)' }}>
            v1.0 • Seedsight Platform
          </div>
        </div>
        <button
          onClick={() => setIsDark(d => !d)}
          style={{
            width: 28, height: 28,
            border: '1px solid var(--cvd-border)',
            background: 'var(--cvd-surface)',
            borderRadius: 7,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--cvd-muted)',
            flexShrink: 0,
          }}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun style={{ width: 13, height: 13 }} /> : <Moon style={{ width: 13, height: 13 }} />}
        </button>
      </div>
    </aside>
  );
}
