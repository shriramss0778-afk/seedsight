import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Zap, TrendingDown, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { ENERGY_OPTIMIZATION } from '../data/sampleData';

function ParamRow({ label, current, optimal, unit, better }) {
  const improved = better === 'lower' ? +optimal < +current : +optimal > +current;
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid var(--cvd-border)' }}>
      <span style={{ fontSize:12, color:'var(--cvd-muted)', minWidth:130 }}>{label}</span>
      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
        <span style={{ fontSize:12, fontFamily:'var(--font-mono)', color:'var(--cvd-charcoal)' }}>{current} {unit}</span>
        <span style={{ fontSize:10, color:'var(--cvd-muted)' }}>→</span>
        <span style={{ fontSize:12, fontFamily:'var(--font-mono)', fontWeight:700, color: improved ? 'var(--status-green)' : 'var(--cvd-gold)' }}>{optimal} {unit}</span>
      </div>
    </div>
  );
}

function OptCard({ r }) {
  const [open, setOpen] = useState(false);
  const isWarn = r.status === 'WARNING' || r.status === 'CRITICAL';
  return (
    <div className="panel" style={{ overflow:'hidden' }}>
      <div
        style={{ padding:'16px 18px', cursor:'pointer' }}
        className="flex flex-col sm:flex-row gap-4 sm:gap-4 sm:items-start justify-between"
        onClick={() => setOpen(o => !o)}
      >
        {/* Left Column: ID, Status Badges, Reactor Name & Description */}
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6, flexWrap:'wrap' }}>
            <span style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing: '0.08em', color:'var(--cvd-muted)' }}>{r.id}</span>
            <span className={`status ${r.status==='RUNNING'?'status-running':r.status==='WARNING'?'status-warning':'status-critical'}`}>{r.status}</span>
            {r.energySaving > 10 && (
              <span style={{ fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', color:'var(--status-amber)', background:'rgba(196,154,78,0.1)', border:'1px solid rgba(196,154,78,0.2)', borderRadius:3, padding:'1px 6px' }}>
                HIGH POTENTIAL
              </span>
            )}
          </div>
          <h3 style={{ fontSize:15, fontWeight:600, color:'var(--cvd-charcoal)', marginBottom:4 }}>{r.name}</h3>
          <p style={{ fontSize:12.5, color:'var(--cvd-muted)', lineHeight: 1.5, margin: 0 }}>
            Reducing plasma power by {(r.currentPower - r.optimalPower).toFixed(1)} kW and adjusting parameters can save <strong style={{ color:'var(--status-green)' }}>{r.energySaving}% energy</strong> with minimal quality impact.
          </p>
        </div>

        {/* Right Column: Energy Saving, Confidence & Chevron indicator */}
        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 sm:gap-1 pt-3 sm:pt-0 border-t sm:border-t-0 border-[var(--cvd-border)] shrink-0">
          <div className="text-left sm:text-right">
            <div style={{ fontSize:22, fontWeight:700, color:'var(--status-green)', letterSpacing:'-0.03em', lineHeight: 1.1 }}>−{r.energySaving}%</div>
            <div style={{ fontSize:9.5, color:'var(--cvd-muted)', textTransform:'uppercase', letterSpacing:'0.08em', marginTop: 2 }}>energy saving</div>
          </div>
          <div className="flex items-center gap-3">
            <div style={{ fontSize:10, color:'var(--cvd-muted)' }}>
              Confidence: <strong style={{ color:'var(--cvd-charcoal)' }}>{r.confidence}%</strong>
            </div>
            <div style={{ color:'var(--cvd-muted)', flexShrink:0 }}>
              {open ? <ChevronUp style={{ width:15, height:15 }} /> : <ChevronDown style={{ width:15, height:15 }} />}
            </div>
          </div>
        </div>
      </div>

      {open && (
        <div style={{ borderTop:'1px solid var(--cvd-border)', padding:'16px 20px', background:'var(--cvd-paper)' }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <div style={{ fontSize:10, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--cvd-muted)', marginBottom:10 }}>Parameter Comparison</div>
              <ParamRow label="Plasma Power"  current={r.currentPower}     optimal={r.optimalPower}     unit="kW"   better="lower" />
              <ParamRow label="Temperature"   current={r.currentTemp}      optimal={r.optimalTemp}      unit="°C"   better="lower" />
              <ParamRow label="Pressure"      current={r.currentPressure}  optimal={r.optimalPressure}  unit="Torr" better="lower" />
              <ParamRow label="CH₄ Flow"      current={r.currentCH4}       optimal={r.optimalCH4}       unit="sccm" better="lower" />
            </div>
            <div>
              <div style={{ fontSize:10, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--cvd-muted)', marginBottom:10 }}>Expected Impact</div>
              {[
                { label:'Energy Reduction',    value:`${r.energySaving}%`,                                        color:'var(--status-green)' },
                { label:'Quality Change',      value:r.qualityImpact === 0 ? 'No change' : `+${r.qualityImpact}%`, color: r.qualityImpact >= 0 ? 'var(--status-green)' : 'var(--status-amber)' },
                { label:'Production Impact',   value:r.productionImpact >= 0 ? `+${r.productionImpact}%` : `${r.productionImpact}%`, color: r.productionImpact >= 0 ? 'var(--status-green)' : 'var(--status-amber)' },
                { label:'AI Confidence',       value:`${r.confidence}%`,                                          color:'var(--cvd-gold)'     },
              ].map(m => (
                <div key={m.label} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid var(--cvd-border)' }}>
                  <span style={{ fontSize:12, color:'var(--cvd-muted)' }}>{m.label}</span>
                  <span style={{ fontSize:12, fontWeight:700, color:m.color }}>{m.value}</span>
                </div>
              ))}
              <button className="button-primary" style={{ width:'100%', marginTop:14, justifyContent:'center' }}>
                <CheckCircle style={{ width:13, height:13 }} /> Apply Optimisation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EnergyOptimizationEngine() {
  const totalSaving = ENERGY_OPTIMIZATION.reduce((a, r) => a + r.energySaving, 0) / ENERGY_OPTIMIZATION.length;
  const barData = ENERGY_OPTIMIZATION.map(r => ({ name: r.id, saving: r.energySaving, confidence: r.confidence }));

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">AI parameter optimisation</p>
          <h2 className="page-title" style={{ marginTop:8 }}>Energy Optimization Engine</h2>
          <p className="page-description">AI-powered reactor parameter analysis — plasma power, temperature, pressure, and gas flow optimisation with predicted energy and quality impact.</p>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:7 }}>
          <span style={{ width:6, height:6, borderRadius:'50%', background:'var(--cvd-gold)', display:'block' }} />
          <span style={{ fontSize:12, color:'var(--cvd-muted)' }}>AI engine active</span>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label:'Avg Saving Potential', value:`${totalSaving.toFixed(1)}%`,        sub:'Fleet average if applied',    color:'var(--status-green)'  },
          { label:'High-Impact Reactors', value:ENERGY_OPTIMIZATION.filter(r=>r.energySaving>10).length, sub:'Saving >10%', color:'var(--status-amber)'  },
          { label:'Monthly Cost Saving',  value:'₹1.82L',                             sub:'If all applied',              color:'var(--cvd-gold)'      },
          { label:'CO₂ Reduction',        value:'~82 kg/day',                         sub:'Estimated fleet reduction',   color:'var(--status-green)'  },
        ].map(k => (
          <div key={k.label} className="metric" style={{ padding:'18px 20px' }}>
            <div className="metric-label">{k.label}</div>
            <div className="metric-value" style={{ fontSize:24, color:k.color }}>{k.value}</div>
            <p className="metric-delta">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="panel mb-5">
        <div className="panel-header"><h3 className="panel-title">Energy saving potential by reactor</h3><span style={{ fontSize:11, color:'var(--cvd-muted)' }}>% reduction achievable</span></div>
        <div style={{ padding:20, height:220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top:5, right:5, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} unit="%" />
              <Tooltip formatter={(v, n) => [n === 'saving' ? `${v}% saving` : `${v}% confidence`, '']} contentStyle={{ background:'var(--cvd-bg)', border:'1px solid var(--cvd-border)', borderRadius:8, fontSize:12 }} />
              <Bar dataKey="saving" name="Energy Saving" radius={[4,4,0,0]}>
                {barData.map((d, i) => <Cell key={i} fill={d.saving > 12 ? 'var(--status-amber)' : d.saving > 6 ? 'var(--cvd-gold)' : 'var(--status-green)'} opacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        {ENERGY_OPTIMIZATION.map(r => <OptCard key={r.id} r={r} />)}
      </div>
    </div>
  );
}
