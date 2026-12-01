import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Target } from 'lucide-react';
import { MARGIN_DATA, BATCH_DATA } from '../data/sampleData';

const GRADE_PRICE = { D:3200, E:2750, F:2400, G:2000, H:1600 };

const batchMargin = BATCH_DATA.slice(0, 14).map(b => ({
  id: b.id,
  margin: +((GRADE_PRICE[b.color] || 2000) - b.costPerCarat).toFixed(0),
  marginPct: +(((GRADE_PRICE[b.color] || 2000) - b.costPerCarat) / (GRADE_PRICE[b.color] || 2000) * 100).toFixed(1),
  reactor: b.reactor,
  color: b.color,
  costPerCarat: b.costPerCarat,
}));

export default function MarginIntelligence() {
  const avgMarginPct = (MARGIN_DATA.reduce((a,r) => a + r.marginPct, 0) / MARGIN_DATA.length).toFixed(1);
  const best  = MARGIN_DATA.reduce((a,b) => b.marginPct > a.marginPct ? b : a, MARGIN_DATA[0]);
  const worst = MARGIN_DATA.reduce((a,b) => b.marginPct < a.marginPct ? b : a, MARGIN_DATA[0]);
  const totalProfit = MARGIN_DATA.reduce((a,r) => a + r.margin * r.carats, 0).toFixed(0);

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">Profitability intelligence</p>
          <h2 className="page-title" style={{ marginTop:8 }}>Margin Intelligence</h2>
          <p className="page-description">Production profitability analysis — cost vs selling price, profit margin per reactor and batch, quality grade impact, and cost reduction opportunities.</p>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label:'Fleet Avg Margin',   value:`${avgMarginPct}%`,                        sub:'Production margin',         icon:TrendingUp,   color:'var(--status-green)'  },
          { label:'Total Profit Today', value:`₹${(+totalProfit/1000).toFixed(0)}k`,     sub:'All active reactors',        icon:DollarSign,   color:'var(--cvd-gold)'      },
          { label:'Best Reactor',       value:best.id,                                    sub:`${best.marginPct}% margin`, icon:Target,       color:'var(--status-green)'  },
          { label:'Lowest Margin',      value:worst.id,                                   sub:`${worst.marginPct}% — needs attention`, icon:TrendingDown, color:'var(--status-amber)' },
        ].map(k => (
          <div key={k.label} className="metric">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <span className="metric-label">{k.label}</span>
              <div className="metric-icon"><k.icon style={{ width:15, height:15, color:k.color }} strokeWidth={1.5} /></div>
            </div>
            <div className="metric-value" style={{ fontSize:24 }}>{k.value}</div>
            <p className="metric-delta">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Margin % by reactor */}
        <div className="panel">
          <div className="panel-header"><h3 className="panel-title">Profit margin by reactor</h3><span style={{ fontSize:11, color:'var(--cvd-muted)' }}>%</span></div>
          <div style={{ padding:20, height:250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MARGIN_DATA} margin={{ top:5, right:5, left:-20, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="id" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} unit="%" />
                <Tooltip formatter={(v) => [`${v}%`, 'Margin']} contentStyle={{ background:'var(--cvd-bg)', border:'1px solid var(--cvd-border)', borderRadius:8, fontSize:12 }} />
                <Bar dataKey="marginPct" radius={[4,4,0,0]}>
                  {MARGIN_DATA.map((d,i) => <Cell key={i} fill={d.marginPct > 42 ? 'var(--status-green)' : d.marginPct > 35 ? 'var(--cvd-gold)' : 'var(--status-amber)'} opacity={0.85} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Batch margin trend */}
        <div className="panel">
          <div className="panel-header"><h3 className="panel-title">Batch margin trend · last 14 batches</h3><span style={{ fontSize:11, color:'var(--cvd-muted)' }}>₹ per carat</span></div>
          <div style={{ padding:20, height:250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={batchMargin} margin={{ top:5, right:5, left:-20, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="id" axisLine={false} tickLine={false} tick={{ fontSize:9, fill:'var(--cvd-muted)' }} interval={2} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} />
                <Tooltip contentStyle={{ background:'var(--cvd-bg)', border:'1px solid var(--cvd-border)', borderRadius:8, fontSize:12 }} />
                <Line type="monotone" dataKey="margin" name="₹ Margin/ct" stroke="var(--cvd-gold)" strokeWidth={2} dot={{ r:3, fill:'var(--cvd-gold)', strokeWidth:0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Full reactor profitability table */}
      <div className="panel mb-5">
        <div className="panel-header"><h3 className="panel-title">Reactor profitability breakdown</h3></div>
        <div className="table-responsive">
        <table className="data-table whitespace-nowrap">
          <thead><tr><th>Reactor</th><th style={{ textAlign:'right' }}>Cost/ct (₹)</th><th style={{ textAlign:'right' }}>Sell Price (₹)</th><th style={{ textAlign:'right' }}>Carats</th><th style={{ textAlign:'right' }}>Margin/ct (₹)</th><th style={{ textAlign:'right' }}>Margin %</th></tr></thead>
          <tbody>
            {MARGIN_DATA.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight:500 }}>{r.name}</td>
                <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', color:'var(--status-amber)', fontWeight:600 }}>₹{r.costPerCt}</td>
                <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', fontWeight:600 }}>₹{r.sellPrice}</td>
                <td style={{ textAlign:'right', fontFamily:'var(--font-mono)' }}>{r.carats}</td>
                <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', color:'var(--status-green)', fontWeight:700 }}>₹{r.margin}</td>
                <td style={{ textAlign:'right' }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'flex-end', gap:8 }}>
                    <div style={{ width:56, height:4, background:'var(--cvd-border)', borderRadius:2 }}>
                      <div style={{ width:`${r.marginPct * 2}%`, height:'100%', background: r.marginPct > 42 ? 'var(--status-green)' : r.marginPct > 35 ? 'var(--cvd-gold)' : 'var(--status-amber)', borderRadius:2 }} />
                    </div>
                    <span style={{ fontSize:12, fontFamily:'var(--font-mono)', fontWeight:700, color: r.marginPct > 42 ? 'var(--status-green)' : r.marginPct > 35 ? 'var(--cvd-gold)' : 'var(--status-amber)' }}>{r.marginPct}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* Improvement tips */}
      <div className="panel">
        <div className="panel-header"><h3 className="panel-title">AI margin improvement recommendations</h3></div>
        <div style={{ padding:'16px 20px', display:'flex', flexDirection:'column', gap:8 }}>
          {[
            { reactor:'PL1-SEC1-CVD03', tip:'Current SI1 grade selling at ₹2,100/ct. Adjusting CH₄/H₂ ratio to 1:8.2 can upgrade to VS2 (₹2,650/ct). Revenue impact: +₹9,400/batch.' },
            { reactor:'PL1-SEC1-CVD06', tip:'Highest cost/carat (₹712) due to process inefficiency. Maintenance and recalibration can reduce to ₹520, improving margin from 23% → 38%.' },
            { reactor:'PL1-SEC1-CVD08', tip:'Idle reactor. Activating during off-peak hours (22:00–06:00) at 34% lower electricity cost generates ₹8,200/day net margin.' },
          ].map((r, i) => (
            <div key={i} style={{ display:'flex', gap:12, padding:'12px 14px', background:'rgba(184,147,90,0.06)', border:'1px solid rgba(184,147,90,0.15)', borderRadius:10 }}>
              <div style={{ height:28, padding:'0 10px', borderRadius:6, background:'rgba(184,147,90,0.1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, color:'var(--cvd-gold)', flexShrink:0 }}>{r.reactor}</div>
              <p style={{ fontSize:13, color:'var(--cvd-charcoal)', lineHeight:1.5, margin:0 }}>{r.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
