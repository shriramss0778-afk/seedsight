import { useState } from 'react';
import {
  Brain, AlertTriangle, ShieldCheck, Flame, Zap, DollarSign,
  ArrowRight, CheckCircle2, XCircle
} from 'lucide-react';
import {
  BATCH_DECISION_PATHWAYS, EARLY_TERMINATION_TRIGGER_DATA,
  AI_RECOMMENDATIONS_LIST
} from '../data/cvdAiData';

export default function BatchDecisionCenter() {
  const [terminationApproved, setTerminationApproved] = useState(false);
  const [selectedPathway, setSelectedPathway] = useState('ALL');

  const term = EARLY_TERMINATION_TRIGGER_DATA.activeTrigger;

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Decision Gate & Early Abort</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-0.5">
            Batch Pathways & Termination
          </h1>
        </div>

        {/* Safety Boundary Notice (Rule 3) */}
        <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-xs font-mono text-amber-800 dark:text-amber-300">
          <strong>Safety Boundary:</strong> Advisory only. Actions require engineer authorization. No automatic reactor abort.
        </div>
      </div>

      {/* Four Decision Pathways Strip (Rule 3) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {BATCH_DECISION_PATHWAYS.map((p) => (
          <div
            key={p.pathway}
            onClick={() => setSelectedPathway(p.pathway)}
            className={`panel p-3 border-t-2 cursor-pointer transition-all ${
              p.pathway === 'TERMINATE'
                ? 'border-t-red-500'
                : p.pathway === 'INTERVENE'
                ? 'border-t-amber-500'
                : p.pathway === 'MONITOR'
                ? 'border-t-blue-500'
                : 'border-t-emerald-500'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-[var(--cvd-charcoal)]">{p.pathway}</span>
              <span className="px-1.5 py-0.2 rounded bg-[var(--cvd-ivory)] font-bold">{p.count} Batches</span>
            </div>
            <p className="text-[11px] text-[var(--cvd-muted)] font-mono mt-1.5 leading-snug">
              {p.description}
            </p>
          </div>
        ))}
      </div>

      {/* Early Termination Trigger Card */}
      <div className="panel p-4 border-l-4 border-l-red-500 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--cvd-border)] pb-2 text-xs font-mono">
          <div>
            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold uppercase bg-red-600 text-white">
              Termination Review Active
            </span>
            <h3 className="text-sm font-bold text-[var(--cvd-charcoal)] mt-1">
              Trigger Evaluation: {term.reactorId} ({term.runId})
            </h3>
            <span className="text-[11px] text-[var(--cvd-muted)]">
              Progress: Hour {term.elapsedHours} of {term.scheduledHours} ({term.remainingHours}h remaining)
            </span>
          </div>

          <div className="text-right">
            <span className="text-[11px] text-[var(--cvd-muted)]">Projected Net Savings if Terminated:</span>
            <div className="text-lg font-bold text-emerald-600">
              ₹{term.netFinancialBenefitOfTerminationINR.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Trade-off Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-0.5">
            <span className="text-[var(--cvd-muted)]">Remaining Utility Spend</span>
            <div className="text-base font-bold text-red-600">
              ₹{term.totalRemainingCostINR.toLocaleString()}
            </div>
            <p className="text-[10px] text-[var(--cvd-muted)]">
              Power: ₹{term.remainingEnergyCostINR.toLocaleString()} • Gas: ₹{term.remainingGasCostINR.toLocaleString()}
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-0.5">
            <span className="text-[var(--cvd-muted)]">Stone Salvage Value</span>
            <div className="text-base font-bold text-amber-600">
              ₹{term.projectedStoneValuePostHpht.toLocaleString()}
            </div>
            <p className="text-[10px] text-[var(--cvd-muted)]">
              Brown output with severe dislocation tangles
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-0.5">
            <span className="text-[var(--cvd-muted)]">Cost-Quality Ratio</span>
            <div className="text-base font-bold text-[var(--cvd-charcoal)]">
              7.4x Cost Deficit
            </div>
            <p className="text-[10px] text-[var(--cvd-muted)]">
              Utility spend exceeds stone value; abort saves seeds
            </p>
          </div>
        </div>

        {/* Explicit Human Approval Action (Rule 3) */}
        <div className="flex items-center justify-between pt-2 border-t border-[var(--cvd-border)] text-xs font-mono">
          <span className="text-[var(--cvd-muted)]">
            Requires explicit sign-off by Lead Engineer
          </span>

          {terminationApproved ? (
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Termination Approved — Cool-Down Command Dispatched
            </span>
          ) : (
            <button
              onClick={() => setTerminationApproved(true)}
              className="px-4 py-1.5 rounded-md text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition-colors"
            >
              Approve Termination
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
