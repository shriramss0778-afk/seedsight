import { AlertTriangle, CheckCircle, Clock, Wrench, Wind, Gauge, ShieldAlert } from 'lucide-react';
import { MAINTENANCE_DATA } from '../data/sampleData';

const RISK_COLOR = { HIGH: 'var(--status-red)', MEDIUM: 'var(--status-amber)', LOW: 'var(--status-green)' };

function RiskBadge({ level }) {
  return (
    <span style={{
      padding: '2px 8px', borderRadius: 4, fontSize: 9.5, fontWeight: 700,
      textTransform: 'uppercase', letterSpacing: '0.08em',
      background: level === 'HIGH' ? 'rgba(176,64,64,0.1)' : level === 'MEDIUM' ? 'rgba(196,154,78,0.1)' : 'rgba(58,112,85,0.08)',
      color: RISK_COLOR[level],
      border: `1px solid ${level === 'HIGH' ? 'rgba(176,64,64,0.2)' : level === 'MEDIUM' ? 'rgba(196,154,78,0.2)' : 'rgba(58,112,85,0.15)'}`,
    }}>{level}</span>
  );
}

function HealthCircle({ score }) {
  const color = score > 80 ? 'var(--status-green)' : score > 60 ? 'var(--cvd-gold)' : 'var(--status-red)';
  const r = 22; const c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: 56, height: 56 }}>
      <svg width="56" height="56" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--cvd-border)" strokeWidth="4" />
        <circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${(score / 100) * c} ${c}`} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--cvd-charcoal)' }}>{score}</span>
      </div>
    </div>
  );
}

export default function PredictiveMaintenance() {
  const urgent = MAINTENANCE_DATA.filter(r => r.healthScore < 65 || r.gasDeliveryHealth < 60);
  const due    = MAINTENANCE_DATA.filter(r => r.remainingLifeDays < 15);
  const avgGasHealth = Math.round(MAINTENANCE_DATA.reduce((a, r) => a + (r.gasDeliveryHealth || 85), 0) / MAINTENANCE_DATA.length);

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">Gas Equipment & Failure Prediction</p>
          <h2 className="page-title" style={{ marginTop: 8 }}>Predictive Maintenance</h2>
          <p className="page-description">
            Continuous health monitoring of Mass Flow Controllers (MFCs), pneumatic gas valves, dual-stage pressure regulators, vacuum seals, and delivery equipment.
          </p>
        </div>
      </header>

      {/* Summary KPIs (Requirement 12: Monitor MFCs, gas valves, regulators, and gas-delivery equipment) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'High Risk Reactors', value: urgent.length, sub: 'Immediate valve/MFC check', icon: AlertTriangle, color: 'var(--status-red)' },
          { label: 'Gas Delivery Health', value: `${avgGasHealth}%`, sub: 'MFCs & valves index', icon: Wind, color: 'var(--cvd-gold)' },
          { label: 'Fleet Avg Health', value: `${Math.round(MAINTENANCE_DATA.reduce((a,r)=>a+r.healthScore,0)/MAINTENANCE_DATA.length)}%`, sub: 'Overall equipment condition', icon: CheckCircle, color: 'var(--status-green)' },
          { label: 'Maintenance Due', value: due.length, sub: 'Within 15 days window', icon: Clock, color: 'var(--status-amber)' },
        ].map(k => (
          <div key={k.label} className="metric">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span className="metric-label">{k.label}</span>
              <div className="metric-icon"><k.icon style={{ width: 15, height: 15, color: k.color }} strokeWidth={1.5} /></div>
            </div>
            <div className="metric-value" style={{ fontSize: 26 }}>{k.value}</div>
            <p className="metric-delta">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Reactor health cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        {MAINTENANCE_DATA.map(r => (
          <div key={r.id} className="panel" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <span style={{ fontSize: 11, color: 'var(--cvd-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {r.id}
                  </span>
                  {r.gasDeliveryHealth < 65 && (
                    <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 6px', borderRadius: 3, background: 'rgba(176,64,64,0.1)', color: 'var(--status-red)', border: '1px solid rgba(176,64,64,0.2)' }}>
                      Gas Valve Alert
                    </span>
                  )}
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--cvd-charcoal)', letterSpacing: '-0.02em' }}>{r.name}</h3>
              </div>
              <HealthCircle score={r.healthScore} />
            </div>

            {/* Risk + life row */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 14, flexWrap: 'wrap' }}>
              <div style={{ minWidth: 90 }}>
                <div style={{ fontSize: 9.5, color: 'var(--cvd-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Failure Probability</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: r.failureProbability > 40 ? 'var(--status-red)' : r.failureProbability > 20 ? 'var(--status-amber)' : 'var(--status-green)' }}>
                  {r.failureProbability}%
                </div>
              </div>

              <div style={{ minWidth: 90 }}>
                <div style={{ fontSize: 9.5, color: 'var(--cvd-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Remaining Life</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--cvd-charcoal)' }}>
                  {r.remainingLifeDays} days
                </div>
              </div>

              <div style={{ minWidth: 90 }}>
                <div style={{ fontSize: 9.5, color: 'var(--cvd-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Gas Delivery Health</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: r.gasDeliveryHealth < 60 ? 'var(--status-red)' : 'var(--status-green)' }}>
                  {r.gasDeliveryHealth}%
                </div>
              </div>
            </div>

            {/* Components detail list (Includes MFCs, valves, regulators) */}
            <div style={{ borderTop: '1px solid var(--cvd-border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 7 }}>
              {r.components?.map(comp => (
                <div key={comp.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                  <div>
                    <span style={{ color: 'var(--cvd-charcoal)', fontWeight: 500 }}>{comp.name}</span>
                    {comp.param && (
                      <span style={{ fontSize: 10.5, color: 'var(--cvd-muted)', marginLeft: 6 }}>({comp.param})</span>
                    )}
                  </div>
                  <RiskBadge level={comp.risk} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
