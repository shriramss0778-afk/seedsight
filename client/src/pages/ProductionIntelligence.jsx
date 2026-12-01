import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Activity, Layers, TrendingUp, Percent, Wind, DollarSign } from 'lucide-react';
import { PRODUCTION_TREND, REACTOR_PRODUCTION } from '../data/sampleData';

const ChartTT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--cvd-bg)', border: '1px solid var(--cvd-border)', borderRadius: 9, padding: '9px 13px', fontSize: 12 }}>
      <p style={{ color: 'var(--cvd-muted)', marginBottom: 5, fontSize: 10 }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: 'var(--cvd-charcoal)', fontWeight: 500 }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value} {p.unit || ''}
        </p>
      ))}
    </div>
  );
};

export default function ProductionIntelligence() {
  const activeReactors = REACTOR_PRODUCTION.filter(r => r.status !== 'IDLE');
  const totalCarats  = REACTOR_PRODUCTION.reduce((a, r) => a + r.carats, 0).toFixed(1);
  const avgYield     = (activeReactors.reduce((a, r) => a + r.quality, 0) / (activeReactors.length || 1)).toFixed(1);
  const totalCycles  = REACTOR_PRODUCTION.reduce((a, r) => a + r.cycles, 0);

  // Gas consumption per growth cycle & per carat (Requirement 5)
  const totalGasLitresCycle = activeReactors.reduce((a, r) => a + (r.gasLitresPerCycle || 0), 0);
  const avgGasLitresPerCycle = Math.round(totalGasLitresCycle / (activeReactors.length || 1));
  const avgGasLitresPerCarat = (activeReactors.reduce((a, r) => a + (r.gasLitresPerCarat || 0), 0) / (activeReactors.length || 1)).toFixed(1);

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">Output, Growth Cycles & Feedstock Consumption</p>
          <h2 className="page-title" style={{ marginTop: 8 }}>Production Intelligence</h2>
          <p className="page-description">
            Complete CVD performance monitoring — carat output, growth cycle tracking, and gas consumption per cycle & per carat.
          </p>
        </div>
      </header>

      {/* KPI Cards (Includes Gas Per Cycle & Gas Per Carat) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Carats Today', value: `${totalCarats} ct`, sub: 'All active reactors', icon: Layers, color: 'var(--cvd-gold)' },
          { label: 'Avg Quality Score', value: `${avgYield}%`, sub: 'Fleet average yield', icon: TrendingUp, color: 'var(--status-green)' },
          { label: 'Gas / Growth Cycle', value: `${avgGasLitresPerCycle} L`, sub: 'Average per 72h run', icon: Wind, color: 'var(--cvd-charcoal)' },
          { label: 'Gas / Carat Output', value: `${avgGasLitresPerCarat} L/ct`, sub: 'Stoichiometric consumption', icon: Percent, color: 'var(--cvd-gold)' },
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Daily production trend */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Daily Production Output & Gas Volume · 14 days</h3>
            <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>Carats vs Litres Gas</span>
          </div>
          <div style={{ padding: 20, height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PRODUCTION_TREND} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} interval={1} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <Tooltip content={<ChartTT />} />
                <Bar dataKey="carats" name="Carats" radius={[4,4,0,0]} fill="var(--cvd-gold)" opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gas consumption per carat trend */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Gas Consumption Per Carat · 14 days</h3>
            <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>L / carat</span>
          </div>
          <div style={{ padding: 20, height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={PRODUCTION_TREND} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} interval={1} />
                <YAxis domain={[70, 120]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <Tooltip content={<ChartTT />} />
                <Line type="monotone" dataKey="gasLitresPerCarat" name="Gas Litres/Carat" stroke="var(--status-green)" strokeWidth={2} dot={{ r: 3, fill: 'var(--status-green)', strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Reactor productivity and gas breakdown table */}
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Reactor Production & Gas Consumption Breakdown</h3>
          <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>Current Growth Cycle</span>
        </div>
        <div className="table-responsive">
          <table className="data-table whitespace-nowrap">
            <thead>
              <tr>
                <th>Reactor</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Carats (ct)</th>
                <th style={{ textAlign: 'right' }}>Gas Flow (sccm)</th>
                <th style={{ textAlign: 'right' }}>Gas / Cycle (L)</th>
                <th style={{ textAlign: 'right' }}>Gas / Carat (L/ct)</th>
                <th style={{ textAlign: 'right' }}>Gas Cost / Ct (₹)</th>
                <th style={{ textAlign: 'right' }}>Quality Score</th>
              </tr>
            </thead>
            <tbody>
              {REACTOR_PRODUCTION.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600, color: 'var(--cvd-charcoal)' }}>{r.name}</td>
                  <td>
                    <span className={`status ${
                      r.status === 'RUNNING'  ? 'status-running'  :
                      r.status === 'WARNING'  ? 'status-warning'  :
                      r.status === 'CRITICAL' ? 'status-critical' : 'status-idle'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{r.carats > 0 ? r.carats : '—'}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{r.totalGasSccm > 0 ? `${r.totalGasSccm}` : '—'}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{r.gasLitresPerCycle > 0 ? `${r.gasLitresPerCycle} L` : '—'}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--cvd-gold)' }}>
                    {r.gasLitresPerCarat > 0 ? `${r.gasLitresPerCarat} L` : '—'}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--status-green)', fontWeight: 600 }}>
                    {r.gasCostPerCarat > 0 ? `₹${r.gasCostPerCarat}` : '—'}
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{r.quality > 0 ? `${r.quality}%` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
