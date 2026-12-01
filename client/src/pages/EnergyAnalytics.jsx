import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Zap, TrendingDown, AlertTriangle, Award, Wind, DollarSign } from 'lucide-react';
import { ENERGY_TREND, REACTOR_PRODUCTION, REACTORS } from '../data/sampleData';

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--cvd-bg)', border: '1px solid var(--cvd-border)', borderRadius: 10, padding: '10px 14px', fontSize: 12 }}>
      <p style={{ color: 'var(--cvd-muted)', marginBottom: 6, fontSize: 11 }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: 'var(--cvd-charcoal)', fontWeight: 500 }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value} {p.unit || ''}
        </p>
      ))}
    </div>
  );
};

const activeReactors = REACTOR_PRODUCTION.filter(r => r.status !== 'IDLE');
const costCompareData = activeReactors.map(r => ({
  name: r.id,
  electricityCost: Math.round(r.elecCostPerCarat || 380),
  gasCost: Math.round(r.gasCostPerCarat || 115),
  totalCost: Math.round((r.elecCostPerCarat || 380) + (r.gasCostPerCarat || 115)),
}));

const AI_INSIGHTS = [
  { reactor: 'PL1-SEC1-CVD03', msg: 'Gas & Power Inefficiency: CH₄ flow deviation (+18%) and excess RF power increase combined hourly expenditure by ₹340/hr. Re-zeroing MFC-1 saves ~14.5% gas.', severity: 'warning' },
  { reactor: 'PL1-SEC1-CVD04', msg: 'Consuming 18% more electricity than fleet average. Optimising plasma impedance matching can reduce usage by ~12%.', severity: 'warning' },
  { reactor: 'PL1-SEC1-CVD07', msg: 'Best-in-class utility efficiency at 18.3 kWh/carat and 88L gas/carat (₹486/ct total expenditure). Settings are optimal.', severity: 'good' },
];

export default function EnergyAnalytics() {
  const totalKw = activeReactors.reduce((a, r) => a + 8.2, 0).toFixed(1);
  const totalGasPerHour = activeReactors.reduce((a, r) => a + (r.totalGasSccm || 315), 0).toFixed(0);
  const avgElectricityCostPerCt = Math.round(activeReactors.reduce((a, r) => a + (r.elecCostPerCarat || 380), 0) / activeReactors.length);
  const avgGasCostPerCt = Math.round(activeReactors.reduce((a, r) => a + (r.gasCostPerCarat || 115), 0) / activeReactors.length);
  const totalUtilityCostPerCt = avgElectricityCostPerCt + avgGasCostPerCt;

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">Power & Utility Expenditure</p>
          <h2 className="page-title" style={{ marginTop: 8 }}>Energy & Gas Analytics</h2>
          <p className="page-description">
            Dual tracking of electrical power draw alongside gas expenditure, stoichiometric efficiency, and utility cost per carat.
          </p>
        </div>
      </header>

      {/* KPIs (Requirement 4: Track gas expenditure alongside electricity costs) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Fleet Power', value: `${totalKw} kW`, sub: 'Live electrical draw', icon: Zap, color: 'var(--cvd-gold)' },
          { label: 'Total Gas Consumption', value: `${totalGasPerHour} sccm`, sub: 'Combined CH₄ + H₂ feed', icon: Wind, color: 'var(--cvd-charcoal)' },
          { label: 'Avg Electricity / Ct', value: `₹${avgElectricityCostPerCt}`, sub: 'Fleet avg power cost', icon: DollarSign, color: 'var(--cvd-gold)' },
          { label: 'Avg Gas Spend / Ct', value: `₹${avgGasCostPerCt}`, sub: `₹${totalUtilityCostPerCt} total utilities`, icon: TrendingDown, color: 'var(--status-green)' },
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
        {/* Power trend */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Fleet Power & Gas Expenditure · 24h</h3>
            <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>kW vs ₹/h Gas</span>
          </div>
          <div style={{ padding: 20, height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ENERGY_TREND} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--cvd-gold)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="var(--cvd-gold)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--status-green)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--status-green)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} interval={3} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <Tooltip content={<TT />} />
                <Area type="monotone" dataKey="total" stroke="var(--cvd-gold)" strokeWidth={2} fill="url(#eg)" dot={false} name="Power (kW)" />
                <Area type="monotone" dataKey="gasExpenditure" stroke="var(--status-green)" strokeWidth={1.8} fill="url(#gg)" dot={false} name="Gas Spend (₹/h)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expenditure per carat: Electricity vs Gas */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Utility Expenditure Per Carat · Reactor Comparison</h3>
            <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>₹ Electricity vs ₹ Gas</span>
          </div>
          <div style={{ padding: 20, height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costCompareData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                  <div style={{ background: 'var(--cvd-bg)', border: '1px solid var(--cvd-border)', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
                    <p style={{ fontWeight: 600, marginBottom: 4 }}>{label}</p>
                    <p style={{ color: 'var(--cvd-gold)' }}>Electricity: ₹{payload[0]?.value}/ct</p>
                    <p style={{ color: 'var(--status-green)' }}>Gas Supply: ₹{payload[1]?.value}/ct</p>
                    <p style={{ fontWeight: 700, marginTop: 4, borderTop: '1px solid var(--cvd-border)', paddingTop: 4 }}>
                      Total Utility: ₹{payload[0]?.value + payload[1]?.value}/ct
                    </p>
                  </div>
                ) : null} />
                <Bar dataKey="electricityCost" name="Electricity Cost (₹/ct)" stackId="a" fill="var(--cvd-gold)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="gasCost" name="Gas Cost (₹/ct)" stackId="a" fill="var(--status-green)" radius={[4, 4, 0, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Gas & Energy Insights */}
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">AI Energy & Gas Delivery Optimizations</h3>
        </div>
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {AI_INSIGHTS.map((ins, i) => (
            <div key={i} style={{
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
              padding: '12px 14px',
              borderRadius: 8,
              background: ins.severity === 'warning' ? 'rgba(196,154,78,0.08)' : 'rgba(58,112,85,0.08)',
              border: `1px solid ${ins.severity === 'warning' ? 'rgba(196,154,78,0.2)' : 'rgba(58,112,85,0.2)'}`,
            }}>
              <span style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 4,
                background: ins.severity === 'warning' ? 'var(--status-amber)' : 'var(--status-green)',
                color: '#fff',
                flexShrink: 0,
              }}>
                {ins.reactor}
              </span>
              <p style={{ fontSize: 12, color: 'var(--cvd-charcoal)', margin: 0, lineHeight: 1.5 }}>
                {ins.msg}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
