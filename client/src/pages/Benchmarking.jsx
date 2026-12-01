import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts';
import { Trophy, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { REACTOR_PRODUCTION } from '../data/sampleData';

const METRICS = ['efficiency', 'utilisation', 'quality', 'health'];

const radarData = METRICS.map(m => {
  const entry = { metric: m.charAt(0).toUpperCase() + m.slice(1) };
  REACTOR_PRODUCTION.filter(r => r.status !== 'IDLE').forEach(r => { entry[r.id] = r[m]; });
  return entry;
});

const RADAR_COLORS = ['#B8935A','#3A7055','#C49A4E','#6b7280','#B04040','#1A1A1A','#9A9690'];

export default function Benchmarking() {
  const active  = REACTOR_PRODUCTION.filter(r => r.status !== 'IDLE');
  const ranked  = [...active].sort((a, b) => (b.efficiency + b.quality + b.utilisation) / 3 - (a.efficiency + a.quality + a.utilisation) / 3);
  const best    = ranked[0];
  const worst   = ranked[ranked.length - 1];

  const overallScore = r => +((r.efficiency + r.quality + r.utilisation) / 3).toFixed(1);

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">Performance ranking</p>
          <h2 className="page-title" style={{ marginTop: 8 }}>Benchmarking</h2>
          <p className="page-description">Reactor-to-reactor performance comparison across energy efficiency, production output, quality score, cost per carat, and utilisation.</p>
        </div>
      </header>

      {/* Best vs worst callout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="panel" style={{ padding: '20px 24px', borderLeft: '3px solid var(--status-green)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Trophy style={{ width: 14, height: 14, color: 'var(--cvd-gold)' }} />
            <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-muted)' }}>Top Performer</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--cvd-charcoal)', marginBottom: 4 }}>{best.name}</div>
          <div style={{ fontSize: 13, color: 'var(--status-green)', fontWeight: 600 }}>Overall score: {overallScore(best)}%</div>
          <p style={{ fontSize: 12, color: 'var(--cvd-muted)', marginTop: 6 }}>Efficiency {best.efficiency}% · Quality {best.quality}% · Utilisation {best.utilisation}%</p>
        </div>
        <div className="panel" style={{ padding: '20px 24px', borderLeft: '3px solid var(--status-amber)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <TrendingDown style={{ width: 14, height: 14, color: 'var(--status-amber)' }} />
            <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-muted)' }}>Needs Improvement</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--cvd-charcoal)', marginBottom: 4 }}>{worst.name}</div>
          <div style={{ fontSize: 13, color: 'var(--status-amber)', fontWeight: 600 }}>Overall score: {overallScore(worst)}%</div>
          <p style={{ fontSize: 12, color: 'var(--cvd-muted)', marginTop: 6 }}>Efficiency {worst.efficiency}% · Quality {worst.quality}% · Utilisation {worst.utilisation}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Overall ranking bar */}
        <div className="panel">
          <div className="panel-header"><h3 className="panel-title">Overall performance ranking</h3></div>
          <div style={{ padding: 20, height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ranked.map(r => ({ name: r.id, score: overallScore(r) }))} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--cvd-border)" />
                <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--cvd-charcoal)', fontWeight: 500 }} width={28} />
                <Tooltip contentStyle={{ background: 'var(--cvd-bg)', border: '1px solid var(--cvd-border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="score" name="Score" radius={[0, 4, 4, 0]}>
                  {ranked.map((r, i) => (
                    <Cell key={i} fill={i === 0 ? 'var(--status-green)' : i === ranked.length - 1 ? 'var(--status-amber)' : 'var(--cvd-gold)'} opacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Multi-metric radar */}
        <div className="panel">
          <div className="panel-header"><h3 className="panel-title">Multi-metric radar</h3><span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>Top 4 reactors</span></div>
          <div style={{ padding: 20, height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--cvd-border)" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: 'var(--cvd-muted)' }} />
                {ranked.slice(0, 4).map((r, i) => (
                  <Radar key={r.id} name={r.id} dataKey={r.id} stroke={RADAR_COLORS[i]} fill={RADAR_COLORS[i]} fillOpacity={0.08} strokeWidth={1.5} />
                ))}
                <Tooltip contentStyle={{ background: 'var(--cvd-bg)', border: '1px solid var(--cvd-border)', borderRadius: 8, fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Full comparison table */}
      <div className="panel">
        <div className="panel-header"><h3 className="panel-title">Full reactor comparison</h3></div>
        <div className="table-responsive">
        <table className="data-table whitespace-nowrap">
          <thead><tr><th>Rank</th><th>Reactor</th><th style={{ textAlign: 'right' }}>Efficiency</th><th style={{ textAlign: 'right' }}>Utilisation</th><th style={{ textAlign: 'right' }}>Quality</th><th style={{ textAlign: 'right' }}>Health</th><th style={{ textAlign: 'right' }}>Cost/ct (₹)</th><th style={{ textAlign: 'right' }}>Overall</th></tr></thead>
          <tbody>
            {ranked.map((r, i) => (
              <tr key={r.id}>
                <td style={{ fontWeight: 700, color: i === 0 ? 'var(--cvd-gold)' : 'var(--cvd-muted)' }}>#{i + 1}</td>
                <td style={{ fontWeight: 500 }}>{r.name}</td>
                {[r.efficiency, r.utilisation, r.quality, r.health].map((v, j) => (
                  <td key={j} style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600, color: v > 88 ? 'var(--status-green)' : v > 75 ? 'var(--cvd-charcoal)' : 'var(--status-amber)' }}>
                    {v}%
                  </td>
                ))}
                <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: r.costPerCarat > 580 ? 'var(--status-amber)' : 'var(--status-green)', fontWeight: 600 }}>
                  {r.costPerCarat}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700, fontFamily: 'var(--font-mono)', background: i === 0 ? 'rgba(58,112,85,0.1)' : i === ranked.length - 1 ? 'rgba(196,154,78,0.1)' : 'var(--cvd-paper)', color: i === 0 ? 'var(--status-green)' : i === ranked.length - 1 ? 'var(--status-amber)' : 'var(--cvd-charcoal)' }}>
                    {overallScore(r)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}
