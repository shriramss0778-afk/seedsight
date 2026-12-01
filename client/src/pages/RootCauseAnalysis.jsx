import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FlaskConical, Search, AlertTriangle, CheckCircle2, XCircle,
  GitCommit, Clock, HelpCircle, Layers, ArrowRight
} from 'lucide-react';
import { ROOT_CAUSE_FIVE_CATEGORIES, RCA_INVESTIGATIONS } from '../data/cvdAiData';

export default function RootCauseAnalysis() {
  const [selectedCase, setSelectedCase] = useState(RCA_INVESTIGATIONS[0]);

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Process Telemetry & Lab Evidence Correlation</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            Root Cause Investigation Workspace
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Structured around the 5 core  root-cause categories, event sequence reconstruction, and ranked hypotheses.
          </p>
        </div>
      </div>

      {/* Five Root-Cause Categories Strip ( Requirement) */}
      <div className="panel p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono">
            Five  Root-Cause Diagnostic Categories
          </div>
          </div>
        <div className="flex flex-wrap gap-2 pt-1">
          {ROOT_CAUSE_FIVE_CATEGORIES.map((cat, i) => (
            <span
              key={i}
              className="px-3 py-1.5 rounded-lg text-xs font-mono bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] text-[var(--cvd-charcoal)] font-medium flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--cvd-gold)]" />
              {cat}
            </span>
          ))}
        </div>
      </div>

      {/* Main Grid: Investigation Cases & Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Case Selector */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--cvd-muted)] font-mono">
            Active Defect Cases
          </div>
          {RCA_INVESTIGATIONS.map((c) => {
            const isSelected = selectedCase.caseId === c.caseId;
            return (
              <motion.div
                key={c.caseId}
                onClick={() => setSelectedCase(c)}
                whileHover={{ scale: 1.01 }}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[var(--cvd-gold)] bg-[var(--cvd-ivory)] shadow-sm'
                    : 'border-[var(--cvd-border)] bg-[var(--cvd-card-bg)] hover:border-gray-400'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-[var(--cvd-charcoal)]">{c.caseId}</span>
                  <span className="text-[var(--cvd-muted)]">{c.date}</span>
                </div>
                <div className="text-xs font-bold text-[var(--cvd-charcoal)] mt-1 font-mono">
                  {c.defectObserved}
                </div>
                <div className="text-[11px] text-[var(--cvd-muted)] mt-1 font-mono">
                  Batch: {c.batchId} • {c.reactor}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Right Column: Case Deep Dive */}
        <div className="lg:col-span-8 panel p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-3">
            <div>
              <span className="text-xs font-mono text-[var(--cvd-muted)] uppercase">Case Dossier</span>
              <h3 className="text-lg font-bold font-mono text-[var(--cvd-charcoal)] mt-0.5">
                {selectedCase.caseId}: {selectedCase.defectObserved}
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-md text-xs font-mono bg-purple-500/10 text-purple-600 font-bold">
              {selectedCase.batchId} ({selectedCase.reactor})
            </span>
          </div>

          {/* Event Sequence Reconstruction (Module 9 Requirement) */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--cvd-gold)]" />
              Event Sequence Reconstruction (Pre-Defect Telemetry Sync)
            </h4>
            <div className="space-y-2">
              {selectedCase.eventSequence.map((seq, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-[var(--cvd-ivory)] text-xs font-mono">
                  <span className="px-2 py-0.5 rounded bg-[var(--cvd-card-bg)] border border-[var(--cvd-border)] font-bold text-[var(--cvd-gold)] flex-shrink-0">
                    {seq.time}
                  </span>
                  <span className="text-[var(--cvd-charcoal)] leading-relaxed">{seq.event}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Ranked Hypotheses & Findings (Module 9 Requirement) */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-indigo-500" />
              Ranked Candidate Hypotheses & Validation Status
            </h4>
            <div className="space-y-2">
              {selectedCase.hypotheses.map((h, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-[var(--cvd-ivory)] text-xs font-mono">
                  <div className="flex items-center gap-2">
                    {h.status === 'VALIDATED' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    )}
                    <span className="text-[var(--cvd-charcoal)]">{h.hypothesis}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[var(--cvd-muted)]">Confidence: {h.confidence}</span>
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      h.status === 'VALIDATED' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'
                    }`}>
                      {h.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Engineering Resolution */}
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-[var(--cvd-charcoal)] space-y-1">
            <div className="font-bold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Root Cause Resolved & SOP Updated:
            </div>
            <p className="text-[var(--cvd-muted)]">{selectedCase.resolution}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
