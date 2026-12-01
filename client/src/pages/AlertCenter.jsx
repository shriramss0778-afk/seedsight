import { useState } from 'react';
import {
  Bell, AlertTriangle, Clock, UserCheck
} from 'lucide-react';
import { EARLY_WARNING_ALERTS } from '../data/cvdAiData';

export default function EarlyWarningCenter() {
  const [alerts, setAlerts] = useState(EARLY_WARNING_ALERTS);
  const [filter, setFilter] = useState('ALL');

  const acknowledgeAlert = (id) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, acknowledgedBy: 'Process Engineer', trend: 'Under Review' } : a));
  };

  const filtered = alerts.filter(a => filter === 'ALL' || a.severity.toUpperCase() === filter);

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">3–6h Defect Lead Time</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-0.5">
            Early Warning Radar
          </h1>
        </div>

        {/* Severity Filter */}
        <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-md border border-[var(--cvd-border)] text-xs font-mono">
          {['ALL', 'CRITICAL', 'WARNING', 'WATCH'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2.5 py-0.5 rounded transition-all ${
                filter === f
                  ? 'bg-[var(--cvd-gold)] text-white font-bold'
                  : 'text-[var(--cvd-charcoal)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Target Lead-Time Benchmark Banner */}
      <div className="panel p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-l-4 border-l-amber-500 text-xs font-mono">
        <div className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <div>
            <strong className="text-[var(--cvd-charcoal)]"> Target Lead Time: 3–6 Hours</strong>
            <span className="text-[var(--cvd-muted)] ml-2">Flags developing defect regimes prior to crystal coloration.</span>
          </div>
        </div>
        <span className="px-2.5 py-0.5 rounded bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] font-bold text-amber-600">
          Average Achieved: 4.8 Hours
        </span>
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filtered.map((alert) => (
          <div
            key={alert.id}
            className={`panel p-4 border-l-4 space-y-3 ${
              alert.severity === 'Critical'
                ? 'border-l-red-500'
                : alert.severity === 'Warning'
                ? 'border-l-amber-500'
                : 'border-l-blue-500'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--cvd-border)] pb-2 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.2 rounded text-[10px] font-bold uppercase ${
                  alert.severity === 'Critical' ? 'bg-red-600 text-white' : alert.severity === 'Warning' ? 'bg-amber-600 text-white' : 'bg-blue-600 text-white'
                }`}>
                  {alert.severity}
                </span>
                <span className="font-bold text-[var(--cvd-charcoal)]">
                  {alert.reactorId} • {alert.runId}
                </span>
                <span className="text-[var(--cvd-muted)]">({alert.id})</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-amber-600 font-semibold">{alert.achievedLeadTime}</span>
                <span className="text-[var(--cvd-muted)]">{alert.onsetTimestamp}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-8 space-y-1.5">
                <div className="text-xs font-bold text-[var(--cvd-charcoal)] font-mono">
                  {alert.category}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-[var(--cvd-muted)]">
                  <span>Contributing Signals:</span>
                  {alert.signals.map((sig, i) => (
                    <span key={i} className="px-1.5 py-0.2 rounded bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] text-[var(--cvd-charcoal)]">
                      {sig}
                    </span>
                  ))}
                </div>
              </div>

              <div className="md:col-span-4 flex flex-col justify-between items-end gap-2 text-xs font-mono">
                <div className="text-right">
                  <span className="text-[var(--cvd-muted)]">Status: </span>
                  <strong className={alert.trend === 'Worsening' ? 'text-red-600' : 'text-emerald-600'}>{alert.trend}</strong>
                  {alert.escalated && (
                    <div className="text-[10px] text-red-600 font-semibold mt-0.5">
                      • Escalated to Supervisor
                    </div>
                  )}
                </div>

                {alert.acknowledgedBy ? (
                  <span className="px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" /> Acknowledged
                  </span>
                ) : (
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="px-3 py-1 rounded bg-[var(--cvd-gold)] text-white font-semibold hover:opacity-90"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
