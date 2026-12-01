import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Leaf, TrendingDown, Sun, Wind, Flame } from 'lucide-react';
import { SUSTAINABILITY_TREND, REACTOR_PRODUCTION } from '../data/sampleData';

export default function SustainabilityDashboard() {
  const latestMonth = SUSTAINABILITY_TREND[SUSTAINABILITY_TREND.length - 1];
  const firstMonth  = SUSTAINABILITY_TREND[0];
  const co2Reduction = ((firstMonth.co2 - latestMonth.co2) / firstMonth.co2 * 100).toFixed(1);
  const totalCO2    = REACTOR_PRODUCTION.reduce((a,r)=>a+r.co2kg,0).toFixed(0);
  const totalGasMitigated = SUSTAINABILITY_TREND.reduce((a,c)=>a+c.gasSavedLitres,0).toLocaleString();
  const totalCh4Mitigated = SUSTAINABILITY_TREND.reduce((a,c)=>a+c.ch4EmissionsMitigatedKg,0).toFixed(1);

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">Environmental Performance & Gas Conservation</p>
          <h2 className="page-title" style={{ marginTop: 8 }}>Sustainability Dashboard</h2>
          <p className="page-description">
            Carbon footprint tracking, fugitive methane abatement, renewable energy mix, and gas conservation metrics across all CVD operations.
          </p>
        </div>
      </header>

      {/* KPI row (Requirement 14: Track gas consumption and relevant environmental metrics) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'CO₂ This Month', value: `${latestMonth.co2.toFixed(0)} kg`, sub: `−${co2Reduction}% vs baseline`, icon: Leaf, color: 'var(--status-green)' },
          { label: 'Gas Feedstock Saved', value: `${totalGasMitigated} L`, sub: 'Via MFC precision tuning', icon: Wind, color: 'var(--cvd-gold)' },
          { label: 'Fugitive CH₄ Mitigated', value: `${totalCh4Mitigated} kg`, sub: 'Direct emissions avoided', icon: Flame, color: 'var(--status-green)' },
          { label: 'Renewable Energy Mix', value: `${latestMonth.renewable.toFixed(0)}%`, sub: 'Of total facility draw', icon: Sun, color: 'var(--cvd-gold)' },
        ].map(k => (
          <div key={k.label} className="metric">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span className="metric-label">{k.label}</span>
              <div className="metric-icon"><k.icon style={{ width: 15, height: 15, color: k.color }} strokeWidth={1.5} /></div>
            </div>
            <div className="metric-value" style={{ fontSize: 24 }}>{k.value}</div>
            <p className="metric-delta" style={{ color: 'var(--status-green)' }}>{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* CO2 trend */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">CO₂ Emissions Trend · 12 months</h3>
            <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>kg / month</span>
          </div>
          <div style={{ padding: 20, height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SUSTAINABILITY_TREND} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="co2g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--status-green)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--status-green)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--cvd-bg)', border: '1px solid var(--cvd-border)', borderRadius: 9, fontSize: 12 }} />
                <Area type="monotone" dataKey="co2" name="CO₂ (kg)" stroke="var(--status-green)" strokeWidth={2} fill="url(#co2g)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gas Conservation Trend */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Gas Conserved Via Stoichiometric Optimization</h3>
            <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>Litres / month</span>
          </div>
          <div style={{ padding: 20, height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SUSTAINABILITY_TREND} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <Tooltip contentStyle={{ background: 'var(--cvd-bg)', border: '1px solid var(--cvd-border)', borderRadius: 9, fontSize: 12 }} />
                <Bar dataKey="gasSavedLitres" name="Gas Saved (L)" fill="var(--cvd-gold)" radius={[4,4,0,0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Reactor Environmental & Gas Footprint */}
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Reactor Environmental Impact & Gas Efficiency</h3>
        </div>
        <div className="table-responsive">
          <table className="data-table whitespace-nowrap">
            <thead>
              <tr>
                <th>Reactor</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>CO₂ (kg/day)</th>
                <th style={{ textAlign: 'right' }}>Gas Feed (sccm)</th>
                <th style={{ textAlign: 'right' }}>Gas Intensity (L/ct)</th>
                <th style={{ textAlign: 'right' }}>Green Score</th>
              </tr>
            </thead>
            <tbody>
              {REACTOR_PRODUCTION.map(r => {
                const kgPerCt = r.carats > 0 ? (r.co2kg / r.carats).toFixed(1) : '—';
                const greenScore = r.carats > 0 ? Math.max(0, 100 - r.co2kg / 0.7).toFixed(0) : '—';
                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600, color: 'var(--cvd-charcoal)' }}>{r.name}</td>
                    <td>
                      <span className={`status ${r.status === 'RUNNING' ? 'status-running' : r.status === 'WARNING' ? 'status-warning' : r.status === 'CRITICAL' ? 'status-critical' : 'status-idle'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{r.co2kg > 0 ? `${r.co2kg} kg` : '—'}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{r.totalGasSccm > 0 ? `${r.totalGasSccm} sccm` : '—'}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--cvd-gold)', fontWeight: 600 }}>{r.gasLitresPerCarat > 0 ? `${r.gasLitresPerCarat} L/ct` : '—'}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600, color: greenScore > 80 ? 'var(--status-green)' : 'var(--status-amber)' }}>
                      {greenScore !== '—' ? `${greenScore}%` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
