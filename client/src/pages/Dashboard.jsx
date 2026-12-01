import { useState } from 'react';
import {
  Server, ShieldAlert, AlertTriangle, ArrowRight,
  DollarSign, CheckCircle2, TrendingDown, Users, Clock, Flame,
  Activity, Wind, Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import {
  FLEET_REACTORS, ATTENTION_QUEUE_ITEMS, SHIFT_HANDOVER,
  FINANCIAL_IMPACT_METRICS
} from '../data/cvdAiData';
import { useCountUp } from '../hooks/useCountUp';

// Subtle 90x36 sparkline generator
const sparklineA = [
  { v: 12 }, { v: 14 }, { v: 13 }, { v: 15 }, { v: 14 }, { v: 16 }, { v: 16 }
];
const sparklineB = [
  { v: 2400 }, { v: 2450 }, { v: 2510 }, { v: 2490 }, { v: 2520 }
];
const sparklineC = [
  { v: 55 }, { v: 56 }, { v: 58 }, { v: 57 }, { v: 57.7 }
];
const sparklineD = [
  { v: 19 }, { v: 20 }, { v: 20.4 }, { v: 20.73 }
];
const sparklineE = [
  { v: 3 }, { v: 2 }, { v: 4 }, { v: 2 }, { v: 2 }
];

export default function CVDDashboard() {
  const [role, setRole] = useState('ALL'); // ALL, OPERATOR, ENGINEER, MANAGER
  const [acknowledgedItems, setAcknowledgedItems] = useState({});

  const toggleAck = (id) => {
    setAcknowledgedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const activeCountRaw = FLEET_REACTORS.filter(r => r.status === 'ACTIVE').length;
  const criticalCountRaw = FLEET_REACTORS.filter(r => r.status === 'CRITICAL').length;
  const warningCountRaw = FLEET_REACTORS.filter(r => r.status === 'WARNING').length;

  // Animated Count-Up numbers starting from 0 and smoothly stopping at the target
  const animatedActiveCount = useCountUp(activeCountRaw, 1000, 0);
  const animatedGasFlow = useCountUp(2519.9, 1300, 1);
  const animatedEnergyDraw = useCountUp(57.7, 1200, 1);
  const animatedGrowthRate = useCountUp(20.73, 1400, 2);
  const animatedCriticalCount = useCountUp(criticalCountRaw, 900, 0);

  return (
    <div className="space-y-5">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-white/40 dark:border-white/10">
        <div>
          <div className="eyebrow mb-1">
            OPERATIONS OVERVIEW
          </div>
          <h2 className="page-title">
            Dashboard
          </h2>
          <p className="page-desc mt-1">
            Live fleet telemetry, Gas Intelligence monitoring, and process-control conditions.
          </p>
        </div>

        {/* Right header controls: Role View & Live Status */}
        <div className="flex items-center gap-3">
          {/* Role Filter Buttons */}
          <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-lg border border-[var(--cvd-border)] text-[11.5px]">
            <span className="px-2 text-[var(--cvd-muted)] flex items-center gap-1 text-[10px] uppercase font-semibold">
              <Users className="w-3 h-3" /> View
            </span>
            {['ALL', 'OPERATOR', 'ENGINEER', 'MANAGER'].map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`px-2.5 py-1 rounded transition-all font-medium ${
                  role === r
                    ? 'bg-[var(--cvd-charcoal)] text-[var(--cvd-ivory)] font-semibold shadow-xs'
                    : 'text-[var(--cvd-charcoal)] hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Live Status Badge */}
          <div className="badge bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 py-1.5 px-3">
            <span className="badge-dot bg-emerald-500 animate-pulse" />
            LIVE
          </div>
        </div>
      </div>

      {/* KPI Grid: 1 col mobile, 2 sm, 5 lg, gap 16px, bottom margin 20px */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Reactors Online */}
        <div className="metric-card">
          <div className="flex items-start justify-between">
            <span className="metric-label">Reactors Online</span>
            <div className="icon-tile">
              <Server className="w-4 h-4 text-[var(--cvd-gold)]" strokeWidth={1.8} />
            </div>
          </div>
          <div className="flex items-end justify-between mt-2">
            <div>
              <div className="metric-value font-mono">
                {animatedActiveCount}<span className="text-sm font-normal text-[var(--cvd-muted)]">/{FLEET_REACTORS.length}</span>
              </div>
              <div className="metric-delta text-[var(--cvd-muted)] mt-1">
                Fleet utilisation
              </div>
            </div>
            {/* 90x36 Sparkline */}
            <div style={{ width: 80, height: 32 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineA}>
                  <Area type="monotone" dataKey="v" stroke="#c29b62" strokeWidth={1.8} fill="#c29b62" fillOpacity={0.15} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Card 2: Total Gas Flow */}
        <div className="metric-card">
          <div className="flex items-start justify-between">
            <span className="metric-label">Total Gas Flow</span>
            <div className="icon-tile">
              <Wind className="w-4 h-4 text-[var(--cvd-gold)]" strokeWidth={1.8} />
            </div>
          </div>
          <div className="flex items-end justify-between mt-2">
            <div>
              <div className="metric-value font-mono">
                {animatedGasFlow.toFixed(1)} <span className="text-xs font-normal text-[var(--cvd-muted)]">sccm</span>
              </div>
              <div className="metric-delta text-[var(--cvd-muted)] mt-1">
                All active reactors
              </div>
            </div>
            <div style={{ width: 80, height: 32 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineB}>
                  <Area type="monotone" dataKey="v" stroke="#c29b62" strokeWidth={1.8} fill="#c29b62" fillOpacity={0.15} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Card 3: Energy Draw */}
        <div className="metric-card">
          <div className="flex items-start justify-between">
            <span className="metric-label">Energy Draw</span>
            <div className="icon-tile">
              <Zap className="w-4 h-4 text-[var(--cvd-gold)]" strokeWidth={1.8} />
            </div>
          </div>
          <div className="flex items-end justify-between mt-2">
            <div>
              <div className="metric-value font-mono">
                {animatedEnergyDraw.toFixed(1)} <span className="text-xs font-normal text-[var(--cvd-muted)]">kW</span>
              </div>
              <div className="metric-delta text-[var(--cvd-muted)] mt-1">
                Aggregate RF draw
              </div>
            </div>
            <div style={{ width: 80, height: 32 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineC}>
                  <Area type="monotone" dataKey="v" stroke="#c29b62" strokeWidth={1.8} fill="#c29b62" fillOpacity={0.15} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Card 4: Growth Rate */}
        <div className="metric-card">
          <div className="flex items-start justify-between">
            <span className="metric-label">Growth Rate</span>
            <div className="icon-tile">
              <Activity className="w-4 h-4 text-[var(--cvd-gold)]" strokeWidth={1.8} />
            </div>
          </div>
          <div className="flex items-end justify-between mt-2">
            <div>
              <div className="metric-value font-mono text-emerald-600 dark:text-emerald-400">
                {animatedGrowthRate.toFixed(2)} <span className="text-xs font-normal text-[var(--cvd-muted)]">μm/h</span>
              </div>
              <div className="metric-delta text-[var(--cvd-muted)] mt-1">
                Combined fleet output
              </div>
            </div>
            <div style={{ width: 80, height: 32 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineD}>
                  <Area type="monotone" dataKey="v" stroke="#3A7055" strokeWidth={1.8} fill="#3A7055" fillOpacity={0.18} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Card 5: Active Anomalies */}
        <div className="metric-card">
          <div className="flex items-start justify-between">
            <span className="metric-label">Active Anomalies</span>
            <div className="icon-tile">
              <AlertTriangle className="w-4 h-4 text-red-500" strokeWidth={1.8} />
            </div>
          </div>
          <div className="flex items-end justify-between mt-2">
            <div>
              <div className="metric-value font-mono text-red-500">
                {animatedCriticalCount}
              </div>
              <div className="metric-delta text-red-500 mt-1">
                {criticalCountRaw} critical
              </div>
            </div>
            <div style={{ width: 80, height: 32 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineE}>
                  <Area type="monotone" dataKey="v" stroke="#B04040" strokeWidth={1.8} fill="#B04040" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Reactor Fleet & Gas Flow + AI Action Item & Delivery Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (8 cols): Reactor Fleet Telemetry & Gas Flow Table */}
        <div className="lg:col-span-8 panel overflow-hidden">
          {/* Panel Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-[var(--cvd-border)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--cvd-charcoal)]">
              Reactor Fleet Telemetry & Gas Flow
            </div>
            <Link to="/live-monitoring" className="text-[11.5px] font-medium text-[var(--cvd-gold)] hover:underline flex items-center gap-1">
              View all reactors <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="data-table whitespace-nowrap">
              <thead>
                <tr>
                  <th>Reactor</th>
                  <th>Status</th>
                  <th>Gas (sccm)</th>
                  <th>CH4 MFC</th>
                  <th>H2 Flow</th>
                  <th>Chamber P</th>
                  <th>RF Power</th>
                  <th>Health</th>
                </tr>
              </thead>
              <tbody>
                {FLEET_REACTORS.map((r) => {
                  const isCritical = r.status === 'CRITICAL';
                  const isWarning = r.status === 'WARNING';
                  const isRunning = r.status === 'ACTIVE';

                  return (
                    <tr key={r.id}>
                      <td className="font-medium text-[var(--cvd-charcoal)]">
                        PL1-SEC1-{r.id.replace('-', '')}
                      </td>
                      <td>
                        <span className={`badge ${
                          isCritical
                            ? 'bg-red-500/10 text-red-600 border border-red-500/20'
                            : isWarning
                            ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                            : isRunning
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                            : 'bg-black/5 dark:bg-white/5 text-[var(--cvd-muted)]'
                        }`}>
                          <span className={`badge-dot ${
                            isCritical ? 'bg-red-500' : isWarning ? 'bg-amber-500' : isRunning ? 'bg-emerald-500' : 'bg-gray-400'
                          }`} />
                          {isRunning ? 'RUNNING' : r.status}
                        </span>
                      </td>
                      <td className="font-mono">{isRunning ? (314.0 + (r.riskScore % 5)).toFixed(1) : '0.0'}</td>
                      <td className={`font-mono ${isWarning ? 'text-amber-600 font-bold' : isCritical ? 'text-red-500 font-bold' : ''}`}>
                        {isRunning ? (15.0 + (isWarning ? 4.19 : isCritical ? -5.77 : 0.08)).toFixed(2) : '0.00'}
                      </td>
                      <td className="font-mono">{isRunning ? (299.1 + (r.riskScore % 2)).toFixed(1) : '0.0'}</td>
                      <td className="font-mono">{isRunning ? '18.1' : '0.1'}</td>
                      <td className="font-mono">{isRunning ? '30.8' : '0.0'}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="w-12 bg-black/10 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${isCritical ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'}`}
                              style={{ width: `${Math.max(15, 100 - r.riskScore)}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] text-[var(--cvd-muted)]">
                            {Math.max(15, 100 - r.riskScore)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column (4 cols): AI Action Items & Gas Delivery Status */}
        <div className="lg:col-span-4 space-y-4">
          {/* AI Action Item Card */}
          <div className="panel p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--cvd-charcoal)]">
                AI Action Item
              </div>
              <Link to="/recommendations" className="text-[11px] font-medium text-[var(--cvd-gold)] hover:underline">
                4 actions ↗
              </Link>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-400">
                  P1 • Gas Delivery
                </span>
                <span className="text-[9px] font-bold uppercase text-red-500">Immediate</span>
              </div>
              <div className="font-semibold text-xs text-[var(--cvd-charcoal)]">
                Emergency Gas Line Isolation — PL1-SEC1-CVD06
              </div>
              <p className="text-[11.5px] text-[var(--cvd-muted)] leading-relaxed">
                CH4 line pressure drop to 1.82 bar indicates active manifold leak or regulator failure. Immediate isolation prevents explosive gas buildup and halts batch spoilage.
              </p>
              <div className="flex items-center gap-3 pt-2 text-[11px]">
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">Prevent 450L gas loss</span>
                <span className="text-[var(--cvd-muted)]">•</span>
                <span className="text-red-500 font-medium">Halt defect escalation</span>
              </div>
            </div>
          </div>

          {/* Gas Delivery Status */}
          <div className="panel p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--cvd-charcoal)]">
                Gas Delivery Status
              </div>
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                7 Active Channels
              </span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-[var(--cvd-border)]/60">
                <span className="text-[var(--cvd-muted)]">CH4 Manifold Supply</span>
                <span className="font-semibold text-[var(--cvd-charcoal)]">108.5 sccm (2.4 bar)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[var(--cvd-border)]/60">
                <span className="text-[var(--cvd-muted)]">H2 Carrier Stream</span>
                <span className="font-semibold text-[var(--cvd-charcoal)]">2740 sccm (3.8 bar)</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[var(--cvd-muted)]">Exfiltration Scrubber</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">Nominal 99.98%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
