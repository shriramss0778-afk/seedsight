import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, Award, Layers, BarChart2, CheckCircle2,
  Calendar, ArrowRight, Star
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line } from 'recharts';
import { GROWTH_ANALYTICS } from '../data/cvdAiData';

export default function GrowthAnalytics() {
  const [tab, setTab] = useState('TRENDS'); // TRENDS, GOLDEN_RUNS

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Historical Batches, Yield & Golden Runs</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            Growth Analytics & Recipe Benchmarking
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Analyzes historical brown rates, recipe durations, reactor-wise quality tracking, and approved golden-run reference baselines.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-xl border border-[var(--cvd-border)] text-xs font-mono">
          <button
            onClick={() => setTab('TRENDS')}
            className={`px-3 py-1.5 rounded-lg transition-all ${tab === 'TRENDS' ? 'bg-[var(--cvd-gold)] text-white font-semibold' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
          >
            Defect Trends (6 Mo)
          </button>
          <button
            onClick={() => setTab('GOLDEN_RUNS')}
            className={`px-3 py-1.5 rounded-lg transition-all ${tab === 'GOLDEN_RUNS' ? 'bg-[var(--cvd-gold)] text-white font-semibold' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
          >
            Golden-Run Library
          </button>
        </div>
      </div>

      {tab === 'TRENDS' ? (
        <div className="panel p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono">
              Historical As-Grown Brown Rate vs. Total Batches ( Target: &lt;15%)
            </h3>
            <span className="text-xs text-[var(--cvd-muted)] font-mono">India Industry Avg: 60–70%</span>
          </div>

          <div style={{ height: 320, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={GROWTH_ANALYTICS.sixMonthTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--cvd-muted)' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--cvd-muted)' }} unit="%" />
                <Tooltip
                  contentStyle={{
                    background: 'var(--cvd-bg)',
                    border: '1px solid var(--cvd-border)',
                    borderRadius: 8,
                    fontSize: 12,
                    fontFamily: 'var(--font-mono)'
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'var(--font-mono)' }} />
                <Bar dataKey="brownRate" name="As-Grown Brown Rate (%)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="hphtTreatedRate" name="Required HPHT Post-Treatment (%)" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.7} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-800 flex items-center justify-between">
            <span><strong>Seedsight Impact:</strong> Brown rate reduced from 68.2% in June to 46.1% in November through closed-loop stoichiometric drift prevention.</span>
            <span className="font-bold">+12.4% Yield Gain</span>
          </div>
        </div>
      ) : (
        /* Golden Run Library (Module 8 Advanced) */
        <div className="panel p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2">
              <Star className="w-4 h-4 text-[var(--cvd-gold)]" />
              Approved Golden-Run Reference Baselines
            </h3>
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Reference Profiles</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {GROWTH_ANALYTICS.goldenRuns.map((gr) => (
              <div key={gr.id} className="p-4 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-2">
                  <span className="font-bold text-[var(--cvd-charcoal)]">{gr.id}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-bold">{gr.color}</span>
                </div>
                <div className="space-y-1 text-[var(--cvd-muted)]">
                  <div>Reactor: <strong className="text-[var(--cvd-charcoal)]">{gr.reactor}</strong></div>
                  <div>Recipe: <span className="text-[var(--cvd-charcoal)]">{gr.recipe}</span></div>
                  <div>Duration: <span>{gr.duration}h Full Plateau</span></div>
                  <div>Clarity: <strong className="text-[var(--cvd-charcoal)]">{gr.clarity}</strong></div>
                  <div>Etch Pit Density: <span className="text-indigo-600">{gr.epd}</span></div>
                  <div>Growth Rate: <span className="text-emerald-600 font-semibold">{gr.growthRate}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
