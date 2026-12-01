import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitCompare, ArrowRight, Layers, FileDown, CheckCircle,
  AlertTriangle, Filter, Sparkles, TrendingUp, Sliders
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { BATCH_COMPARISON_SAMPLES, GROWTH_ANALYTICS_DATA } from '../data/cvdAiData';

const TRACE_TIMELINE = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i * 3}h`,
  batch88_temp: 915 + Math.sin(i / 3) * 4,
  batch84_temp: 915 + (i > 9 ? (i - 9) * 5.2 : 0) + Math.random() * 3, // excursion
  batch88_ratio: 0.050,
  batch84_ratio: 0.050 + (i > 8 ? 0.009 : 0) + Math.random() * 0.002,
  batch88_oes: 0.65,
  batch84_oes: 0.65 + (i > 8 ? 0.45 : 0) + Math.random() * 0.05,
}));

export default function BatchComparison() {
  const [selectedBatches, setSelectedBatches] = useState(['BATCH-2026-088', 'BATCH-2026-084']);
  const [activeSignal, setActiveSignal] = useState('temp'); // temp, ratio, oes

  const toggleBatch = (id) => {
    if (selectedBatches.includes(id)) {
      if (selectedBatches.length > 1) {
        setSelectedBatches(selectedBatches.filter(b => b !== id));
      }
    } else {
      setSelectedBatches([...selectedBatches, id]);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Comparative & Multi-Batch Intelligence</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            Batch Comparison & Aligned Trace Overlay
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Side-by-side growth phase normalization, OES spectral overlay, and material difference detection between successful and affected runs.
          </p>
        </div>

        <button className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold font-mono bg-[var(--cvd-gold)] text-white hover:opacity-90 transition-opacity">
          <FileDown className="w-4 h-4" />
          Export Controlled Comparison Report
        </button>
      </div>

      {/* Batch Selectors */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1">
        <span className="text-xs font-mono uppercase text-[var(--cvd-muted)] flex items-center gap-1.5 flex-shrink-0">
          <Filter className="w-3.5 h-3.5" /> Select Batches to Overlay:
        </span>
        {BATCH_COMPARISON_SAMPLES.map(b => {
          const isSelected = selectedBatches.includes(b.batchId);
          return (
            <button
              key={b.batchId}
              onClick={() => toggleBatch(b.batchId)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-2 flex-shrink-0 border ${
                isSelected
                  ? 'border-[var(--cvd-gold)] bg-[var(--cvd-ivory)] text-[var(--cvd-charcoal)] font-semibold shadow-sm'
                  : 'border-[var(--cvd-border)] bg-[var(--cvd-card-bg)] text-[var(--cvd-muted)] hover:border-gray-400'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${b.defectScore > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`} />
              {b.batchId} ({b.outcome.split(' ')[0]})
            </button>
          );
        })}
      </div>

      {/* Aligned Multi-Batch Growth Trace Overlay */}
      <div className="panel p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-3">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-[var(--cvd-gold)]" />
              Aligned Multi-Batch Trace Overlay (Phase Normalized across 72h)
            </h3>
            <span className="text-xs text-[var(--cvd-muted)] font-mono">
              Comparing BATCH-2026-088 (Golden Run D-Colorless) vs BATCH-2026-084 (Affected Brown Run)
            </span>
          </div>

          {/* Metric Selector */}
          <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-lg border border-[var(--cvd-border)] text-xs font-mono">
            <button
              onClick={() => setActiveSignal('temp')}
              className={`px-2.5 py-1 rounded transition-colors ${activeSignal === 'temp' ? 'bg-[var(--cvd-gold)] text-white font-medium' : 'text-[var(--cvd-muted)]'}`}
            >
              Pyrometer Substrate (°C)
            </button>
            <button
              onClick={() => setActiveSignal('ratio')}
              className={`px-2.5 py-1 rounded transition-colors ${activeSignal === 'ratio' ? 'bg-[var(--cvd-gold)] text-white font-medium' : 'text-[var(--cvd-muted)]'}`}
            >
              CH₄/H₂ Ratio
            </button>
            <button
              onClick={() => setActiveSignal('oes')}
              className={`px-2.5 py-1 rounded transition-colors ${activeSignal === 'oes' ? 'bg-[var(--cvd-gold)] text-white font-medium' : 'text-[var(--cvd-muted)]'}`}
            >
              OES CH/Hα
            </button>
          </div>
        </div>

        {/* Animated Recharts Line Chart */}
        <div style={{ height: 320, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={TRACE_TIMELINE} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
              <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--cvd-muted)' }} />
              <YAxis
                domain={activeSignal === 'temp' ? [850, 1020] : activeSignal === 'ratio' ? [0.04, 0.07] : [0.5, 1.3]}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: 'var(--cvd-muted)' }}
              />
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
              <Line
                type="monotone"
                dataKey={activeSignal === 'temp' ? 'batch88_temp' : activeSignal === 'ratio' ? 'batch88_ratio' : 'batch88_oes'}
                name="BATCH-2026-088 (Golden Colorless)"
                stroke="#10b981"
                strokeWidth={2.2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey={activeSignal === 'temp' ? 'batch84_temp' : activeSignal === 'ratio' ? 'batch84_ratio' : 'batch84_oes'}
                name="BATCH-2026-084 (Affected Brown Stone)"
                stroke="#f59e0b"
                strokeWidth={2.2}
                strokeDasharray="4 4"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Material Difference Highlighting Banner */}
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-mono text-[var(--cvd-charcoal)] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <strong>Material Deviation Detected at Hour 27:</strong> In BATCH-2026-084, substrate temperature ramped +67°C above the recipe tolerance band, coinciding with an OES CH/Hα spike to 1.12. This unmanaged drift trapped vacancy clusters, producing the brownish body color.
          </div>
        </div>
      </div>

      {/* Side-by-Side Batch Quality & Parameter Metrics */}
      <div className="panel p-6 space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono">
          Side-by-Side Parameter & Defect Comparison Matrix
        </h3>
        <div className="overflow-x-auto">
          <table className="data-table whitespace-nowrap w-full">
            <thead>
              <tr>
                <th>Batch Run ID</th>
                <th>Recipe Template</th>
                <th>Duration</th>
                <th style={{ textAlign: 'right' }}>Avg CH₄ (sccm)</th>
                <th style={{ textAlign: 'right' }}>Avg Substrate Temp</th>
                <th style={{ textAlign: 'right' }}>OES CH/Hα Ratio</th>
                <th style={{ textAlign: 'right' }}>Defect Risk Score</th>
                <th>Confirmed Outcome</th>
                <th style={{ textAlign: 'right' }}>Yield %</th>
              </tr>
            </thead>
            <tbody>
              {BATCH_COMPARISON_SAMPLES.map((b) => (
                <tr key={b.batchId}>
                  <td className="font-mono font-bold text-[var(--cvd-charcoal)]">{b.batchId}</td>
                  <td className="font-mono text-xs">{b.recipe}</td>
                  <td className="font-mono text-xs">{b.duration}</td>
                  <td style={{ textAlign: 'right' }} className="font-mono font-semibold">{b.ch4Avg}</td>
                  <td style={{ textAlign: 'right' }} className="font-mono font-semibold">{b.tempAvg}°C</td>
                  <td style={{ textAlign: 'right' }} className="font-mono font-semibold">{b.oesRatioAvg}</td>
                  <td style={{ textAlign: 'right' }}>
                    <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                      b.defectScore > 50 ? 'bg-amber-500/10 text-amber-600' : 'bg-emerald-500/10 text-emerald-600'
                    }`}>
                      {b.defectScore}/100
                    </span>
                  </td>
                  <td>
                    <span className="font-semibold text-xs text-[var(--cvd-charcoal)]">{b.outcome}</span>
                  </td>
                  <td style={{ textAlign: 'right' }} className="font-mono font-bold text-emerald-600">
                    {b.yieldRate}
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
