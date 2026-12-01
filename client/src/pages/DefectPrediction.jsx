import { useState } from 'react';
import {
  ShieldAlert, Sparkles, Eye, CheckCircle2, AlertCircle
} from 'lucide-react';
import { DEFECT_PREDICTIONS } from '../data/cvdAiData';

export default function DefectPrediction() {
  const [selectedModel, setSelectedModel] = useState(DEFECT_PREDICTIONS[0]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Model Predictions (Not Lab Confirmation)</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-0.5">
            Defect Risk & Early Indicators
          </h1>
        </div>

        {/* Batch Selector */}
        <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-md border border-[var(--cvd-border)] text-xs font-mono">
          <span className="text-[var(--cvd-muted)] px-1.5">Batch:</span>
          {DEFECT_PREDICTIONS.map(m => (
            <button
              key={m.reactorId}
              onClick={() => setSelectedModel(m)}
              className={`px-2.5 py-0.5 rounded transition-all ${
                selectedModel.reactorId === m.reactorId
                  ? 'bg-[var(--cvd-gold)] text-white font-bold'
                  : 'text-[var(--cvd-charcoal)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {m.reactorId} ({m.overallRiskScore})
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: 0-100 Score + 3 Indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Overall Risk Score Card */}
        <div className="lg:col-span-4 panel p-4 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-2 text-xs font-mono">
              <span className="text-[var(--cvd-muted)] uppercase">
                Predicted Defect Risk
              </span>
              <span className={`badge ${
                selectedModel.riskBand === 'Critical'
                  ? 'bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20'
                  : selectedModel.riskBand === 'High'
                  ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20'
                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
              }`}>
                {selectedModel.riskBand} Band
              </span>
            </div>

            <div className="my-4 text-center">
              <div className={`text-5xl font-black font-mono tracking-tight ${
                selectedModel.overallRiskScore > 75
                  ? 'text-red-600'
                  : selectedModel.overallRiskScore > 40
                  ? 'text-amber-600'
                  : 'text-emerald-600'
              }`}>
                {selectedModel.overallRiskScore}
                <span className="text-xl text-[var(--cvd-muted)] font-normal">/100</span>
              </div>
              <div className="text-xs font-mono text-[var(--cvd-muted)] mt-1">
                Batch {selectedModel.runId} • {selectedModel.growthStage}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-1 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-[var(--cvd-muted)]">Predicted As-Grown Color:</span>
              <strong className="text-[var(--cvd-charcoal)]">{selectedModel.predictedAsGrownColor}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--cvd-muted)]">Confirmed Lab Color:</span>
              <strong className="text-amber-700 dark:text-amber-400">{selectedModel.confirmedLabDefect || 'Unconfirmed'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--cvd-muted)]">Projected Quality:</span>
              <strong className="text-indigo-600 dark:text-indigo-400">{selectedModel.projectedQualityRange}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--cvd-muted)]">Model Confidence:</span>
              <strong className="text-emerald-600">{selectedModel.modelConfidence}</strong>
            </div>
          </div>
        </div>

        {/* Right: Three Separate Indicators (Rule 1: Labelled Predicted) */}
        <div className="lg:col-span-8 panel p-4 space-y-4">
          <div className="border-b border-[var(--cvd-border)] pb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono">
              Separate Predicted Risk Indicators
            </h3>
            <span className="text-[11px] font-mono text-[var(--cvd-muted)]">Model: {selectedModel.modelVersion}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Vacancy Risk */}
            <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[var(--cvd-muted)]">Predicted Vacancies</span>
                <span className="font-bold text-red-600">{selectedModel.vacancyClusterRisk}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-red-500 h-full rounded-full"
                  style={{ width: `${selectedModel.vacancyClusterRisk}%` }}
                />
              </div>
              <p className="text-[10px] text-[var(--cvd-muted)] font-mono">
                Multi-vacancy cluster probability
              </p>
            </div>

            {/* Dislocation Risk */}
            <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[var(--cvd-muted)]">Predicted Dislocations</span>
                <span className="font-bold text-amber-600">{selectedModel.dislocationPropagationRisk}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full"
                  style={{ width: `${selectedModel.dislocationPropagationRisk}%` }}
                />
              </div>
              <p className="text-[10px] text-[var(--cvd-muted)] font-mono">
                Early-stage shear strain network
              </p>
            </div>

            {/* Process Instability */}
            <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[var(--cvd-muted)]">Process Instability</span>
                <span className="font-bold text-blue-600">{selectedModel.processInstabilityRisk}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-blue-500 h-full rounded-full"
                  style={{ width: `${selectedModel.processInstabilityRisk}%` }}
                />
              </div>
              <p className="text-[10px] text-[var(--cvd-muted)] font-mono">
                Reflected power and pressure drift
              </p>
            </div>
          </div>

          {/* Evidence Panel */}
          <div className="border border-[var(--cvd-border)] rounded-lg p-3 bg-[var(--cvd-card-bg)] space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-purple-600" />
              Evidence Panel (Predicted Factor Contributions)
            </h4>
            <div className="space-y-1.5">
              {selectedModel.evidence.map((ev, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded bg-[var(--cvd-ivory)] text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[var(--cvd-charcoal)]">{ev.feature || ev.factor}:</span>
                    <span className="text-[var(--cvd-muted)]">{ev.detail}</span>
                  </div>
                  <span className="font-bold text-purple-700 dark:text-purple-400">+{ev.contribution}% Risk</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
