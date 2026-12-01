import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Flame, CheckCircle, AlertTriangle, ArrowRight,
  ShieldCheck, DollarSign, Filter, Layers, Download
} from 'lucide-react';
import { HPHT_INTELLIGENCE_RECORDS, FINANCIAL_IMPACT_METRICS } from '../data/cvdAiData';

export default function HPHTIntelligence() {
  const [stones, setStones] = useState(HPHT_INTELLIGENCE_RECORDS);
  const [selectedStone, setSelectedStone] = useState(HPHT_INTELLIGENCE_RECORDS[0]);
  const [filter, setFilter] = useState('ALL');

  const filteredStones = stones.filter(s => {
    if (filter === 'ALL') return true;
    if (filter === 'HIGH') return s.hphtSuitability.includes('HIGH');
    if (filter === 'SCREENED_OUT') return s.status === 'SCREENED_OUT';
    if (filter === 'COMPLETED') return s.status === 'COMPLETED';
    return true;
  });

  const exportHphtData = () => {
    const csvContent = "data:text/csv;charset=utf-8," +
      ["Stone ID,Batch,Reactor,Carats,As-Grown Color,Brown Severity,Suitability,Treatment Cost (INR),Projected Value Post-HPHT (INR),Current As-Grown Value (INR),Net Gain (INR),Status,Assigned Facility"]
      .concat(stones.map(s => `"${s.stoneId}","${s.batchId}","${s.reactor}",${s.caratWeight},"${s.asGrownColor}","${s.brownSeverity}","${s.hphtSuitability}",${s.treatmentCostINR},${s.projectedValuePostHphtINR},${s.currentValueAsGrownINR},${s.netFinancialGainINR},"${s.status}","${s.treatmentFacility}"`))
      .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CVD_AI_HPHT_Optimization_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Decision Support & Post-Treatment</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            HPHT Intelligence & Treatment Optimization
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Incoming stone defect maps, brown severity screening, recovery economics, and restricted treatment provider dispatch.
          </p>
        </div>

        {/* Global Financial Pill & Export Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={exportHphtData}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] text-xs font-mono font-bold text-[var(--cvd-charcoal)] hover:border-[var(--cvd-gold)] transition-all"
          >
            <Download className="w-3.5 h-3.5 text-[var(--cvd-gold)]" /> Export HPHT Ledger CSV
          </button>

          <div className="flex items-center gap-3 bg-[var(--cvd-ivory)] p-3 rounded-xl border border-[var(--cvd-border)]">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase text-[var(--cvd-muted)]">Monthly HPHT Cost Avoided</div>
              <div className="text-base font-bold text-emerald-600 font-mono">
                ₹{(FINANCIAL_IMPACT_METRICS.hphtAvoidedMonthlyINR / 100000).toFixed(2)} Lakh
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }} className="panel p-4">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)]">
            <span>Commercial Brown Rate</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono mt-1 text-[var(--cvd-charcoal)]">
            {FINANCIAL_IMPACT_METRICS.asGrownBrownRatePercent}%
          </div>
          <div className="text-[11px] text-amber-600 mt-1 font-mono">Indian CVD Industry Baseline: 60–70%</div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }} className="panel p-4">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)]">
            <span>HPHT Cost / Carat</span>
            <DollarSign className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold font-mono mt-1 text-[var(--cvd-charcoal)]">
            ₹{FINANCIAL_IMPACT_METRICS.hphtCostPerCaratINR}
          </div>
          <div className="text-[11px] text-[var(--cvd-muted)] mt-1 font-mono">≈ $5.10 per carat post-growth fee</div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }} className="panel p-4">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)]">
            <span>Stones Evaluated</span>
            <Sparkles className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold font-mono mt-1 text-[var(--cvd-charcoal)]">
            {stones.length} Batches
          </div>
          <div className="text-[11px] text-emerald-600 mt-1 font-mono">1 Screened Out (Dislocation Tangle)</div>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }} className="panel p-4">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)]">
            <span>Payback Period Target</span>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono mt-1 text-emerald-600">
            {FINANCIAL_IMPACT_METRICS.paybackPeriodMonths}
          </div>
          <div className="text-[11px] text-[var(--cvd-muted)] mt-1 font-mono">Via in-situ early prevention</div>
        </motion.div>
      </div>

      {/* Main Grid: Stone List & Detail Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Stone Selector & Filter */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[var(--cvd-gold)]" />
              Incoming Stone Evaluation Queue
            </h3>
            <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-lg border border-[var(--cvd-border)] text-xs font-mono">
              <button
                onClick={() => setFilter('ALL')}
                className={`px-2.5 py-1 rounded transition-colors ${filter === 'ALL' ? 'bg-[var(--cvd-gold)] text-white font-medium' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('HIGH')}
                className={`px-2.5 py-1 rounded transition-colors ${filter === 'HIGH' ? 'bg-[var(--cvd-gold)] text-white font-medium' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
              >
                Eligible
              </button>
              <button
                onClick={() => setFilter('SCREENED_OUT')}
                className={`px-2.5 py-1 rounded transition-colors ${filter === 'SCREENED_OUT' ? 'bg-[var(--cvd-gold)] text-white font-medium' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
              >
                Screened Out
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredStones.map((stone) => {
              const isSelected = selectedStone.stoneId === stone.stoneId;
              const isScreenedOut = stone.status === 'SCREENED_OUT';
              return (
                <motion.div
                  key={stone.stoneId}
                  onClick={() => setSelectedStone(stone)}
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.12 }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[var(--cvd-gold)] bg-[var(--cvd-ivory)] shadow-sm'
                      : 'border-[var(--cvd-border)] bg-[var(--cvd-card-bg)] hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[var(--cvd-charcoal)]">{stone.stoneId}</span>
                        <span className="text-xs px-2 py-0.5 rounded font-mono font-medium bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                          {stone.caratWeight} ct
                        </span>
                      </div>
                      <div className="text-xs text-[var(--cvd-muted)] mt-1 font-mono">
                        Run: {stone.batchId} • Reactor: {stone.reactor}
                      </div>
                    </div>
                    <div>
                      {isScreenedOut ? (
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-red-500/10 text-red-500 border border-red-500/20">
                          UNSUITABLE
                        </span>
                      ) : stone.status === 'COMPLETED' ? (
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          ANNEALED
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                          ELIGIBLE
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 text-xs flex justify-between items-center pt-2 border-t border-[var(--cvd-border)] text-[var(--cvd-muted)] font-mono">
                    <span>As-Grown: <strong className="text-[var(--cvd-charcoal)]">{stone.asGrownColor.split(' ')[0]}</strong></span>
                    <span>Net Gain: <strong className="text-emerald-600 font-semibold">₹{stone.netFinancialGainINR.toLocaleString()}</strong></span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detailed Stone Characterization & Treatment Map */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedStone.stoneId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="panel p-6 space-y-6"
            >
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-4">
                <div>
                  <div className="text-xs text-[var(--cvd-muted)] font-mono uppercase tracking-wider">
                    Stone Profile & Treatment Assessment
                  </div>
                  <h2 className="text-xl font-bold font-mono text-[var(--cvd-charcoal)] mt-0.5">
                    {selectedStone.stoneId} ({selectedStone.caratWeight} Carats)
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--cvd-muted)] font-mono">Assigned Facility:</span>
                  <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-500/10 text-indigo-600 font-mono">
                    {selectedStone.treatmentFacility}
                  </span>
                </div>
              </div>

              {/* Brown Severity & Dislocation Screening Card */}
              <div className={`p-4 rounded-xl border ${
                selectedStone.status === 'SCREENED_OUT'
                  ? 'bg-red-500/5 border-red-500/30'
                  : 'bg-emerald-500/5 border-emerald-500/30'
              }`}>
                <div className="flex items-start gap-3">
                  {selectedStone.status === 'SCREENED_OUT' ? (
                    <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  ) : (
                    <ShieldCheck className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h4 className="text-sm font-bold text-[var(--cvd-charcoal)]">
                      {selectedStone.status === 'SCREENED_OUT' ? 'Eligibility Screening: High Dislocation Tangle' : 'HPHT Post-Treatment Eligible'}
                    </h4>
                    <p className="text-xs text-[var(--cvd-muted)] mt-1 leading-relaxed font-mono">
                      {selectedStone.brownSeverity}
                    </p>
                    <div className="mt-2 text-xs font-mono font-medium text-[var(--cvd-charcoal)]">
                      Suitability Recommendation: <span className={selectedStone.status === 'SCREENED_OUT' ? 'text-red-600 font-bold' : 'text-emerald-600 font-bold'}>
                        {selectedStone.hphtSuitability}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Economic Recovery Modeling */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--cvd-muted)] font-mono mb-3">
                  Commercial Recovery Projection (DOC-20261129-WA0005 Module 12)
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)]">
                    <div className="text-[11px] text-[var(--cvd-muted)] font-mono">As-Grown Valuation</div>
                    <div className="text-base font-bold font-mono text-[var(--cvd-charcoal)] mt-1">
                      ₹{selectedStone.currentValueAsGrownINR.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)]">
                    <div className="text-[11px] text-[var(--cvd-muted)] font-mono">HPHT Treatment Cost</div>
                    <div className="text-base font-bold font-mono text-amber-600 mt-1">
                      ₹{selectedStone.treatmentCostINR.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)]">
                    <div className="text-[11px] text-[var(--cvd-muted)] font-mono">Post-HPHT Value</div>
                    <div className="text-base font-bold font-mono text-emerald-600 mt-1">
                      ₹{selectedStone.projectedValuePostHphtINR.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)]">
                    <div className="text-[11px] text-[var(--cvd-muted)] font-mono">Projected Net Gain</div>
                    <div className="text-base font-bold font-mono text-indigo-600 mt-1">
                      ₹{selectedStone.netFinancialGainINR.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Before & After Characterization Trace */}
              <div className="border border-[var(--cvd-border)] rounded-xl p-4 bg-[var(--cvd-card-bg)]">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono mb-3 flex items-center justify-between">
                  <span>Before & After Treatment Traceability (Stone ID #{selectedStone.stoneId})</span>
                  <span className="text-[11px] text-[var(--cvd-muted)] font-normal">Pressures: 5.5 GPa • 2100°C</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg bg-[var(--cvd-ivory)]">
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 font-semibold">
                      Pre-Treatment (As-Grown)
                    </span>
                    <div className="mt-2 text-xs space-y-1 font-mono">
                      <div>Color: <span className="font-semibold text-[var(--cvd-charcoal)]">{selectedStone.asGrownColor}</span></div>
                      <div>Defect Mechanism: <span className="text-amber-600 font-semibold">Vacancy Agglomerate</span></div>
                      <div>Clarity Estimate: <span className="text-[var(--cvd-charcoal)]">SI1 / VS2</span></div>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-[var(--cvd-ivory)]">
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-semibold">
                      Post-Treatment Outcome
                    </span>
                    <div className="mt-2 text-xs space-y-1 font-mono">
                      <div>Color Result: <span className="font-semibold text-emerald-600">{selectedStone.postHphtColor || 'Pending Treatment Run'}</span></div>
                      <div>Dislocation Anneal: <span className="text-[var(--cvd-charcoal)]">{selectedStone.status === 'SCREENED_OUT' ? 'Blocked (High Risk)' : '84% Vacancies Recombined'}</span></div>
                      <div>Final Grade: <span className="text-emerald-600 font-semibold">{selectedStone.postHphtColor ? 'Colorless (Type IIa)' : 'Projected D-F'}</span></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[var(--cvd-border)]">
                <button
                  disabled={selectedStone.status === 'SCREENED_OUT'}
                  className="px-4 py-2 rounded-lg text-xs font-semibold font-mono tracking-wide bg-[var(--cvd-gold)] text-white hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Dispatch to Surat HPHT Facility
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
