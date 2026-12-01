import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Settings2, TrendingUp, Clock, Zap } from 'lucide-react';
import { PROCESS_OPT } from '../data/sampleData';

const EFFORT_COLOR = { Low:'var(--status-green)', Medium:'var(--status-amber)', High:'var(--status-red)' };

export default function ProcessOptimization() {
  const barData = PROCESS_OPT.map(p => ({ name: p.reactor, confidence: p.confidence }));

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">CVD process intelligence</p>
          <h2 className="page-title" style={{ marginTop:8 }}>Process Optimization</h2>
          <p className="page-description">AI-driven CVD growth process analysis — cycle time reduction, parameter improvements, energy reduction strategies, and quality enhancement recommendations.</p>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label:'Optimisations Available', value:PROCESS_OPT.length,                                          sub:'Across all reactors',        color:'var(--cvd-charcoal)' },
          { label:'Low Effort Wins',          value:PROCESS_OPT.filter(p=>p.effort==='Low').length,              sub:'Apply immediately',          color:'var(--status-green)' },
          { label:'Avg AI Confidence',        value:`${(PROCESS_OPT.reduce((a,p)=>a+p.confidence,0)/PROCESS_OPT.length).toFixed(0)}%`, sub:'Recommendation accuracy', color:'var(--cvd-gold)' },
          { label:'Combined Impact',          value:'~28%',                                                       sub:'Energy + quality if applied', color:'var(--status-green)' },
        ].map(k => (
          <div key={k.label} className="metric" style={{ padding:'18px 20px' }}>
            <div className="metric-label">{k.label}</div>
            <div className="metric-value" style={{ fontSize:24, color:k.color }}>{k.value}</div>
            <p className="metric-delta">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="panel mb-5">
        <div className="panel-header"><h3 className="panel-title">AI recommendation confidence by reactor</h3><span style={{ fontSize:11, color:'var(--cvd-muted)' }}>%</span></div>
        <div style={{ padding:20, height:200 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top:5, right:5, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} />
              <YAxis domain={[70,100]} axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} unit="%" />
              <Tooltip contentStyle={{ background:'var(--cvd-bg)', border:'1px solid var(--cvd-border)', borderRadius:8, fontSize:12 }} />
              <Bar dataKey="confidence" name="Confidence %" radius={[4,4,0,0]}>
                {barData.map((d,i) => <Cell key={i} fill={d.confidence >= 90 ? 'var(--status-green)' : d.confidence >= 84 ? 'var(--cvd-gold)' : 'var(--status-amber)'} opacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {PROCESS_OPT.map((p, i) => (
          <div key={i} className="panel" style={{ padding:'18px 20px', display:'flex', gap:16, flexWrap:'wrap', alignItems:'flex-start' }}>
            <div style={{ minWidth:180, flexShrink:0 }} className="w-full sm:w-auto">
              <div style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--cvd-muted)', marginBottom:4 }}>{p.reactor}</div>
              <div style={{ fontSize:15, fontWeight:600, color:'var(--cvd-charcoal)', marginBottom:8 }}>{p.parameter}</div>
              <div style={{ display:'flex', gap:14 }}>
                <div>
                  <div style={{ fontSize:9.5, color:'var(--cvd-muted)', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:3 }}>Current</div>
                  <div style={{ fontSize:14, fontFamily:'var(--font-mono)', fontWeight:600, color:'var(--status-amber)' }}>{p.current}</div>
                </div>
                <div style={{ display:'flex', alignItems:'center', color:'var(--cvd-muted)', fontSize:12 }}>→</div>
                <div>
                  <div style={{ fontSize:9.5, color:'var(--cvd-muted)', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:3 }}>Optimal</div>
                  <div style={{ fontSize:14, fontFamily:'var(--font-mono)', fontWeight:600, color:'var(--status-green)' }}>{p.optimal}</div>
                </div>
              </div>
            </div>

            <div style={{ flex:1, minWidth:200 }}>
              <div style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--cvd-muted)', marginBottom:6 }}>Expected Impact</div>
              <p style={{ fontSize:13, color:'var(--cvd-charcoal)', lineHeight:1.5, margin:'0 0 10px' }}>{p.impact}</p>
              <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                <div style={{ padding:'3px 10px', borderRadius:4, fontSize:10, fontWeight:700, background:'rgba(58,112,85,0.08)', color:'var(--status-green)', border:'1px solid rgba(58,112,85,0.15)' }}>{p.saving}</div>
                <div style={{ padding:'3px 10px', borderRadius:4, fontSize:10, fontWeight:700, background:`${EFFORT_COLOR[p.effort]}15`, color:EFFORT_COLOR[p.effort], border:`1px solid ${EFFORT_COLOR[p.effort]}30` }}>
                  {p.effort} effort
                </div>
                <div style={{ padding:'3px 10px', borderRadius:4, fontSize:10, background:'var(--cvd-paper)', color:'var(--cvd-muted)', border:'1px solid var(--cvd-border)' }}>
                  Confidence: {p.confidence}%
                </div>
              </div>
            </div>

            <div style={{ flexShrink:0, display:'flex', gap:8 }} className="w-full sm:w-auto sm:self-end pt-2 sm:pt-0">
              <button className="button-primary w-full sm:w-auto" style={{ fontSize:11 }}>Apply</button>
              <button className="button-secondary w-full sm:w-auto" style={{ fontSize:11 }}>Simulate</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
