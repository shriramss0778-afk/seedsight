import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, TrendingDown, Zap, BarChart2, Wind } from 'lucide-react';
import { REACTOR_PRODUCTION, COST_BREAKDOWN } from '../data/sampleData';

const COLORS = ['var(--cvd-gold)', 'var(--status-amber)', 'var(--status-green)', 'var(--cvd-charcoal)', 'var(--cvd-muted)'];

const OPPORTUNITIES = [
  { title: 'Re-zero MFC-CH4 on PL1-SEC1-CVD03', saving: '₹36 / carat', impact: 'High', desc: 'Corrects 18% methane over-delivery; saves ₹4,200/mo in pure gas expenditure without downtime.' },
  { title: 'Seal secondary manifold joint on PL1-SEC1-CVD06', saving: '₹72 / carat', impact: 'Critical', desc: 'Halts 1.62 bar pressure drop and eliminates gas leakage wastage immediately.' },
  { title: 'Optimise PL1-SEC1-CVD04 carrier gas dilution', saving: '₹18 / carat', impact: 'Medium', desc: 'Throttles excess hydrogen purge flow to 298 sccm.' },
];

export default function CostIntelligence() {
  const activeReactors = REACTOR_PRODUCTION.filter(r => r.status !== 'IDLE');
  const avgTotalCost = (activeReactors.reduce((a, r) => a + r.costPerCarat, 0) / (activeReactors.length || 1)).toFixed(0);
  const avgGasCost   = (activeReactors.reduce((a, r) => a + (r.gasCostPerCarat || 115), 0) / (activeReactors.length || 1)).toFixed(0);
  const totalMonthly = (COST_BREAKDOWN.reduce((a, c) => a + c.amount, 0) / 100000).toFixed(2);
  const savingPotential = 126;

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">Financial & Gas Feedstock Intelligence</p>
          <h2 className="page-title" style={{ marginTop: 8 }}>Cost Intelligence</h2>
          <p className="page-description">
            Complete cost allocation per diamond carat and production batch — electricity, methane/hydrogen gas expenditure, maintenance, and consumables.
          </p>
        </div>
      </header>

      {/* KPI strip (Requirement 13: Calculate gas expenditure per carat and production batch) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Avg Cost / Carat', value: `₹${avgTotalCost}`, sub: 'Fleet production average', icon: DollarSign, color: 'var(--cvd-charcoal)' },
          { label: 'Gas Expenditure / Ct', value: `₹${avgGasCost}`, sub: '23% of total unit cost', icon: Wind, color: 'var(--cvd-gold)' },
          { label: 'Monthly Facility Spend', value: `₹${totalMonthly}L`, sub: 'All utility & feedstock', icon: BarChart2, color: 'var(--status-amber)' },
          { label: 'Saving Potential', value: `₹${savingPotential}/ct`, sub: 'Gas + power optimizations', icon: TrendingDown, color: 'var(--status-green)' },
        ].map(k => (
          <div key={k.label} className="metric">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span className="metric-label">{k.label}</span>
              <div className="metric-icon"><k.icon style={{ width: 15, height: 15, color: k.color }} strokeWidth={1.5} /></div>
            </div>
            <div className="metric-value" style={{ fontSize: 24 }}>{k.value}</div>
            <p className="metric-delta">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Cost breakdown donut */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Monthly Facility Cost Allocation</h3>
          </div>
          <div style={{ padding: '20px', display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ width: 180, height: 180, flexShrink: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={COST_BREAKDOWN} cx="50%" cy="50%" innerRadius={52} outerRadius={78} dataKey="amount" paddingAngle={2}>
                    {COST_BREAKDOWN.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`₹${(v/1000).toFixed(0)}k`, '']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ flex: 1, minWidth: 160 }}>
              {COST_BREAKDOWN.map((c, i) => (
                <div key={c.category} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--cvd-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: 'var(--cvd-charcoal)' }}>{c.category}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--cvd-charcoal)' }}>₹{(c.amount/1000).toFixed(0)}k</div>
                    <div style={{ fontSize: 10, color: 'var(--cvd-muted)' }}>{c.pct}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cost per carat by reactor stacked: Electricity + Gas */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Cost Per Carat · Electricity vs Gas Spend</h3>
            <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>₹ / carat</span>
          </div>
          <div style={{ padding: 20, height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeReactors.map(r => ({ name: r.id, elec: r.elecCostPerCarat, gas: r.gasCostPerCarat, total: r.costPerCarat }))} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                  <div style={{ background: 'var(--cvd-bg)', border: '1px solid var(--cvd-border)', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
                    <p style={{ fontWeight: 600 }}>{label}</p>
                    <p style={{ color: 'var(--cvd-gold)' }}>Electricity: ₹{payload[0]?.value}/ct</p>
                    <p style={{ color: 'var(--status-green)' }}>Gas Feedstock: ₹{payload[1]?.value}/ct</p>
                  </div>
                ) : null} />
                <Bar dataKey="elec" name="Electricity" stackId="a" fill="var(--cvd-gold)" />
                <Bar dataKey="gas" name="Gas Supply" stackId="a" fill="var(--status-green)" radius={[4,4,0,0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Opportunities */}
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Cost Reduction Opportunities</h3>
        </div>
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {OPPORTUNITIES.map((opp, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderRadius: 8, background: 'var(--cvd-paper)', border: '1px solid var(--cvd-border)', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--cvd-charcoal)' }}>{opp.title}</div>
                <div style={{ fontSize: 11, color: 'var(--cvd-muted)', marginTop: 2 }}>{opp.desc}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--status-green)', fontFamily: 'var(--font-mono)' }}>{opp.saving}</div>
                <div style={{ fontSize: 10, color: 'var(--cvd-muted)', textTransform: 'uppercase' }}>{opp.impact} Impact</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
