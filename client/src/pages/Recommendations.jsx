import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lightbulb, CheckCircle2, Sliders, ArrowRight, ShieldCheck,
  AlertTriangle, Filter, Sparkles, Clock, Undo2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AI_RECOMMENDATIONS_LIST } from '../data/cvdAiData';

export default function Recommendations() {
  const [recs, setRecs] = useState(AI_RECOMMENDATIONS_LIST);
  const [filter, setFilter] = useState('ALL');
  const navigate = useNavigate();

  const handleAction = (id, newStatus) => {
    setRecs(recs.map(r => r.id === id ? { ...r, responseStatus: newStatus } : r));
  };

  const filtered = recs.filter(r => {
    if (filter === 'ALL') return true;
    if (filter === 'PENDING') return r.responseStatus.includes('PENDING');
    if (filter === 'ACCEPTED') return r.responseStatus === 'ACCEPTED';
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Ranked Engineering Investigations</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            AI Recommendations & Parameter Review
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Evidence-based recommendations, parameter correction guidance with approved bounds, and audit response tracking.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-xl border border-[var(--cvd-border)] text-xs font-mono">
          {['ALL', 'PENDING', 'ACCEPTED'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filter === f
                  ? 'bg-[var(--cvd-gold)] text-white font-semibold shadow-sm'
                  : 'text-[var(--cvd-charcoal)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Advisory Notice Banner (Module 6 Requirement) */}
      <div className="panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[var(--cvd-ivory)] border-l-4 border-l-[var(--cvd-gold)] text-xs font-mono">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-[var(--cvd-gold)] flex-shrink-0" />
          <div>
            <strong className="text-[var(--cvd-charcoal)]">Advisory Governance:</strong>
            <span className="text-[var(--cvd-muted)] ml-1">
              Recommendations suggest investigations and parameter adjustments within approved recipe envelopes. Actions require engineer authorization.
            </span>
          </div>
        </div>
        <button
          onClick={() => navigate('/simulator')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--cvd-card-bg)] border border-[var(--cvd-border)] font-bold text-[var(--cvd-gold)] hover:border-[var(--cvd-gold)] flex-shrink-0"
        >
          <Sliders className="w-3.5 h-3.5" /> Open Parameter Simulator
        </button>
      </div>

      {/* Recommendations Cards */}
      <div className="space-y-4">
        {filtered.map((rec) => {
          const isPending = rec.responseStatus.includes('PENDING');
          const isAccepted = rec.responseStatus === 'ACCEPTED';
          return (
            <motion.div
              key={rec.id}
              whileHover={{ scale: 1.005 }}
              className={`panel p-6 border-l-4 space-y-4 transition-all ${
                rec.priority.includes('P1')
                  ? 'border-l-red-500'
                  : rec.priority.includes('P2')
                  ? 'border-l-amber-500'
                  : 'border-l-blue-500'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-3">
                <div className="flex items-center gap-2.5">
                  <span className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold uppercase ${
                    rec.priority.includes('P1') ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'
                  }`}>
                    {rec.priority}
                  </span>
                  <span className="font-mono text-base font-bold text-[var(--cvd-charcoal)]">
                    {rec.reactorId} • {rec.runId}
                  </span>
                  <span className="text-xs text-[var(--cvd-muted)] font-mono">({rec.id})</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded">
                    Expected Benefit: {rec.expectedSavings}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold font-mono text-[var(--cvd-charcoal)]">
                  {rec.title}
                </h3>
                <p className="text-xs font-mono text-[var(--cvd-muted)] mt-1.5 leading-relaxed">
                  {rec.rationale}
                </p>
              </div>

              {/* Parameter Review & Approved Bounds */}
              <div className="p-3.5 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] text-xs font-mono space-y-2">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span>Approved Recipe Envelope: <strong className="text-[var(--cvd-charcoal)]">{rec.bounds}</strong></span>
                  <span className="text-indigo-600 font-semibold">{rec.actionSuggested}</span>
                </div>
                <div className="text-[11px] text-[var(--cvd-muted)] pt-1 border-t border-[var(--cvd-border)]">
                  Effectiveness Tracking: {rec.effectivenessMetric}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 text-xs font-mono">
                <span className="text-[var(--cvd-muted)]">
                  Status: <strong className={isAccepted ? 'text-emerald-600' : 'text-amber-600'}>{rec.responseStatus}</strong>
                </span>

                <div className="flex items-center gap-2">
                  {isPending ? (
                    <>
                      <button
                        onClick={() => handleAction(rec.id, 'DEFERRED')}
                        className="px-3 py-1.5 rounded-lg border border-[var(--cvd-border)] text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]"
                      >
                        Defer Investigation
                      </button>
                      <button
                        onClick={() => handleAction(rec.id, 'ACCEPTED')}
                        className="px-4 py-1.5 rounded-lg bg-[var(--cvd-gold)] text-white font-bold hover:opacity-90"
                      >
                        Accept & Approve Action
                      </button>
                    </>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approved by Process Engineer
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
