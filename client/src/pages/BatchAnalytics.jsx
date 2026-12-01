import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ScatterChart, Scatter, ZAxis } from 'recharts';
import { Layers, Star, TrendingUp, Award } from 'lucide-react';
import { BATCH_DATA } from '../data/sampleData';

const SORT_OPTIONS = ['Date', 'Quality', 'kWh/ct', 'Yield%', 'Cost/ct'];
const COLOR_MAP = { D:'#e8dfd0', E:'#d4c5a8', F:'#c0ab80', G:'#a68f60', H:'#8a7040' };

export default function BatchAnalytics() {
  const [sort, setSort] = useState('Quality');
  const [reactor, setReactor] = useState('ALL');

  const reactors = ['ALL', ...new Set(BATCH_DATA.map(b => b.reactor))];
  const filtered = BATCH_DATA.filter(b => reactor === 'ALL' || b.reactor === reactor);
  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'Quality')   return b.quality - a.quality;
    if (sort === 'kWh/ct')    return a.kwhPerCarat - b.kwhPerCarat;
    if (sort === 'Yield%')    return b.yieldPct - a.yieldPct;
    if (sort === 'Cost/ct')   return a.costPerCarat - b.costPerCarat;
    return new Date(b.date) - new Date(a.date);
  });

  const best  = [...BATCH_DATA].sort((a,b) => b.quality - a.quality)[0];
  const avgQ  = (BATCH_DATA.reduce((a,b) => a + b.quality, 0) / BATCH_DATA.length).toFixed(1);
  const avgKwh = (BATCH_DATA.reduce((a,b) => a + b.kwhPerCarat, 0) / BATCH_DATA.length).toFixed(1);

  const chartData = sorted.slice(0, 12).map(b => ({ id: b.id, quality: b.quality, kwh: b.kwhPerCarat }));

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">Growth batch analysis</p>
          <h2 className="page-title" style={{ marginTop:8 }}>Batch Analytics</h2>
          <p className="page-description">Compare diamond growth batches — energy consumption, quality output, yield percentage, and optimal growth condition identification.</p>
        </div>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label:'Total Batches',    value:BATCH_DATA.length,      sub:'Analysed this month',      icon:Layers,    color:'var(--cvd-charcoal)' },
          { label:'Best Quality',     value:`${best.quality}%`,     sub:`Batch ${best.id} · ${best.reactor}`, icon:Award, color:'var(--cvd-gold)' },
          { label:'Avg Quality Score',value:`${avgQ}%`,             sub:'Fleet batch average',      icon:Star,      color:'var(--status-green)' },
          { label:'Avg kWh / Carat',  value:`${avgKwh}`,            sub:'Energy efficiency avg',    icon:TrendingUp,color:'var(--cvd-muted)'    },
        ].map(k => (
          <div key={k.label} className="metric" style={{ padding:'18px 20px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
              <span className="metric-label">{k.label}</span>
              <div className="metric-icon"><k.icon style={{ width:15, height:15, color:k.color }} strokeWidth={1.5} /></div>
            </div>
            <div className="metric-value" style={{ fontSize:24 }}>{k.value}</div>
            <p className="metric-delta">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="panel mb-5">
        <div className="panel-header"><h3 className="panel-title">Quality score — top 12 batches</h3><span style={{ fontSize:11, color:'var(--cvd-muted)' }}>%</span></div>
        <div style={{ padding:20, height:230 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top:5, right:5, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
              <XAxis dataKey="id" axisLine={false} tickLine={false} tick={{ fontSize:9, fill:'var(--cvd-muted)' }} />
              <YAxis domain={[70,100]} axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'var(--cvd-muted)' }} unit="%" />
              <Tooltip contentStyle={{ background:'var(--cvd-bg)', border:'1px solid var(--cvd-border)', borderRadius:8, fontSize:12 }} />
              <Bar dataKey="quality" name="Quality %" radius={[4,4,0,0]}>
                {chartData.map((d,i) => <Cell key={i} fill={d.quality >= 90 ? 'var(--status-green)' : d.quality >= 82 ? 'var(--cvd-gold)' : 'var(--status-amber)'} opacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Controls + table */}
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Batch comparison table</h3>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            <select value={reactor} onChange={e => setReactor(e.target.value)} className="field" style={{ padding:'4px 10px', fontSize:11, width:'auto' }}>
              {reactors.map(r => <option key={r}>{r}</option>)}
            </select>
            <select value={sort} onChange={e => setSort(e.target.value)} className="field" style={{ padding:'4px 10px', fontSize:11, width:'auto' }}>
              {SORT_OPTIONS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div style={{ overflowX:'auto' }}>
          <table className="data-table whitespace-nowrap">
            <thead>
              <tr><th>Batch</th><th>Reactor</th><th>Date</th><th style={{ textAlign:'right' }}>Duration (h)</th><th style={{ textAlign:'right' }}>Carats</th><th style={{ textAlign:'right' }}>kWh/ct</th><th style={{ textAlign:'right' }}>Quality</th><th style={{ textAlign:'right' }}>Yield%</th><th>Color</th><th>Clarity</th><th style={{ textAlign:'right' }}>Cost/ct (₹)</th></tr>
            </thead>
            <tbody>
              {sorted.map((b, i) => (
                <tr key={b.id} style={{ background: i === 0 ? 'rgba(184,147,90,0.04)' : undefined }}>
                  <td style={{ fontWeight:600, color: i === 0 ? 'var(--cvd-gold)' : 'var(--cvd-charcoal)', fontFamily:'var(--font-mono)', fontSize:12 }}>{b.id}</td>
                  <td style={{ fontWeight:500 }}>{b.reactor}</td>
                  <td style={{ fontSize:12, color:'var(--cvd-muted)' }}>{b.date}</td>
                  <td style={{ textAlign:'right', fontFamily:'var(--font-mono)' }}>{b.duration}</td>
                  <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', fontWeight:600 }}>{b.carats}</td>
                  <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', color: b.kwhPerCarat > 24 ? 'var(--status-amber)' : b.kwhPerCarat < 20 ? 'var(--status-green)' : 'var(--cvd-charcoal)', fontWeight:600 }}>{b.kwhPerCarat}</td>
                  <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', color: b.quality >= 90 ? 'var(--status-green)' : b.quality >= 80 ? 'var(--cvd-gold)' : 'var(--status-amber)', fontWeight:700 }}>{b.quality}%</td>
                  <td style={{ textAlign:'right', fontFamily:'var(--font-mono)' }}>{b.yieldPct}%</td>
                  <td><span style={{ padding:'2px 7px', borderRadius:4, fontSize:11, fontWeight:700, background:'var(--cvd-ivory)', color:'var(--cvd-charcoal)' }}>{b.color}</span></td>
                  <td><span style={{ fontSize:11, fontFamily:'var(--font-mono)' }}>{b.clarity}</span></td>
                  <td style={{ textAlign:'right', fontFamily:'var(--font-mono)' }}>₹{b.costPerCarat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
