import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingDown, DollarSign, Leaf, CheckCircle, Clock } from 'lucide-react';
import { SAVINGS_TIMELINE, RECOMMENDATION_OUTCOMES } from '../data/sampleData';

const aiOnIdx = 3; // April = index 3

export default function EnergySavingsTracker() {
  const totalSaved    = SAVINGS_TIMELINE.reduce((a, m) => a + m.costSaved, 0);
  const totalKwhSaved = SAVINGS_TIMELINE.reduce((a, m) => a + m.savedKwh, 0);
  const totalCo2      = SAVINGS_TIMELINE.reduce((a, m) => a + m.co2Saved, 0);
  const successRate   = RECOMMENDATION_OUTCOMES.filter(r => r.applied && r.success).length / RECOMMENDATION_OUTCOMES.filter(r => r.applied).length * 100;

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">AI impact measurement</p>
          <h2 className="page-title" style={{ marginTop:8 }}>Energy Savings Tracker</h2>
          <p className="page-description">Real-world measurement of AI optimisation impact — energy savings, cost reduction, efficiency improvement, and carbon reduction since deployment.</p>
        </div>
        <div style={{ fontSize:11, color:'var(--cvd-muted)', textAlign:'right' }}>
          <div style={{ color:'var(--status-green)', fontWeight:600, fontSize:12 }}>AI Deployed: Apr 2026</div>
          <div>9 months of savings data</div>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label:'Total Cost Saved',     value:`₹${(totalSaved/100000).toFixed(2)}L`,  sub:'Since AI deployment',        icon:DollarSign,  color:'var(--status-green)'  },
          { label:'Total kWh Saved',      value:`${totalKwhSaved.toFixed(0)} kWh`,       sub:'Cumulative energy reduction', icon:TrendingDown,color:'var(--cvd-gold)'      },
          { label:'CO₂ Reduction',        value:`${totalCo2.toFixed(0)} kg`,              sub:'Carbon avoided',             icon:Leaf,        color:'var(--status-green)'  },
          { label:'Recommendation Win %', value:`${successRate.toFixed(0)}%`,             sub:'AI accuracy rate',           icon:CheckCircle, color:'var(--cvd-gold)'      },
        ].map(k => (
          <div key={k.label} className="metric">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <span className="metric-label">{k.label}</span>
              <div className="metric-icon"><k.icon style={{ width:15, height:15, color:k.color }} strokeWidth={1.5} /></div>
            </div>
            <div className="metric-value" style={{ fontSize:24 }}>{k.value}</div>
            <p className="metric-delta" style={{ color:k.color }}>{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Before/after energy comparison */}
      <div className="panel mb-5">
        <div className="panel-header">
          <h3 className="panel-title">Energy consumption before vs after AI · 12 months</h3>
          <div style={{ display:'flex', gap:14 }}>
            {[{ color:'var(--cvd-border)', label:'Before AI' }, { color:'var(--status-green)', label:'After AI' }].map(l => (
              <div key={l.label} style={{ display:'flex', alignItems:'center', gap:6 }}>
                <span style={{ width:10, height:3, background:l.color, display:'block', borderRadius:1 }} />
                <span style={{ fontSize:10, color:'var(--cvd-muted)' }}>{l.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding:20, height:280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={SAVINGS_TIMELINE} margin={{ top:5, right:5, left:-20, bottom:0 }}>
              <defs>
                <linearGradient id="befg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--cvd-muted)" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="var(--cvd-muted)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="aftg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--status-green)" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="var(--status-green)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} />
              <YAxis domain={[50,80]} axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} unit=" kWh" />
              <Tooltip contentStyle={{ background:'var(--cvd-bg)', border:'1px solid var(--cvd-border)', borderRadius:9, fontSize:12 }} />
              <Area type="monotone" dataKey="beforeKwh" name="Before AI (kWh)" stroke="var(--cvd-muted)" strokeWidth={1.5} fill="url(#befg)" dot={false} strokeDasharray="4 3" />
              <Area type="monotone" dataKey="afterKwh"  name="After AI (kWh)"  stroke="var(--status-green)" strokeWidth={2} fill="url(#aftg)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly savings bars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <div className="panel">
          <div className="panel-header"><h3 className="panel-title">Monthly cost savings (₹)</h3></div>
          <div style={{ padding:20, height:220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SAVINGS_TIMELINE.filter(m => m.costSaved > 0)} margin={{ top:5, right:5, left:-10, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} />
                <Tooltip formatter={(v) => [`₹${v.toLocaleString()}`, 'Saved']} contentStyle={{ background:'var(--cvd-bg)', border:'1px solid var(--cvd-border)', borderRadius:8, fontSize:12 }} />
                <Bar dataKey="costSaved" name="Cost Saved" fill="var(--status-green)" radius={[4,4,0,0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recommendation outcomes */}
        <div className="panel">
          <div className="panel-header"><h3 className="panel-title">Recommendation outcomes</h3><span style={{ fontSize:11, color:'var(--cvd-muted)' }}>Predicted vs actual</span></div>
          <div style={{ padding:'12px 16px', display:'flex', flexDirection:'column', gap:8 }}>
            {RECOMMENDATION_OUTCOMES.map((r, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', borderRadius:8, background: r.applied ? (r.success ? 'rgba(58,112,85,0.05)' : 'var(--cvd-paper)') : 'var(--cvd-paper)', border:`1px solid ${r.applied && r.success ? 'rgba(58,112,85,0.12)' : 'var(--cvd-border)'}` }}>
                <div style={{ width:26, height:26, borderRadius:6, flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', background: r.applied ? (r.success ? 'rgba(58,112,85,0.1)' : 'var(--cvd-ivory)') : 'var(--cvd-ivory)' }}>
                  {r.applied ? (r.success ? <CheckCircle style={{ width:13, height:13, color:'var(--status-green)' }} /> : <Clock style={{ width:13, height:13, color:'var(--cvd-muted)' }} />) : <Clock style={{ width:13, height:13, color:'var(--cvd-muted)' }} />}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:500, color:'var(--cvd-charcoal)' }}>{r.rec}</div>
                  <div style={{ fontSize:11, color:'var(--cvd-muted)', marginTop:1 }}>
                    {r.applied ? (r.actualSaving ? `Predicted: ${r.predictedSaving}% → Actual: ${r.actualSaving}%` : 'Pending') : 'Not yet applied'}
                  </div>
                </div>
                <span style={{ fontSize:10, fontWeight:600, color: r.applied ? (r.success ? 'var(--status-green)' : 'var(--cvd-muted)') : 'var(--cvd-muted)', textTransform:'uppercase' }}>
                  {r.applied ? (r.success ? 'SUCCESS' : 'PENDING') : 'PENDING'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
