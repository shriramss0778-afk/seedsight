import { useState } from 'react';
import { motion } from 'framer-motion';
import { GitCommit, Search, ShieldCheck, Microscope, Award, FileSpreadsheet, ArrowRight, CheckCircle2 } from 'lucide-react';
import { SEED_TO_STONE_CHAIN, INDUSTRIAL_CERTIFICATIONS } from '../data/cvdAiData';

export default function CharacterizationTraceability() {
  const [selectedChain, setSelectedChain] = useState(SEED_TO_STONE_CHAIN[0]);
  const [activeTab, setActiveTab] = useState('LINEAGE'); // LINEAGE or CERTS
  const [searchQuery, setSearchQuery] = useState('');

  const filteredChains = SEED_TO_STONE_CHAIN.filter(c =>
    c.seedId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.stoneId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.linkedRunId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Foundational Traceability & Lab Characterization</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            Characterization & Seed-to-Stone Traceability
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Closes the feedback loop between physical seeds, in-situ growth runs, defect band annotations, and final laboratory certifications.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-xl border border-[var(--cvd-border)] text-xs font-mono">
          <button
            onClick={() => setActiveTab('LINEAGE')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'LINEAGE' ? 'bg-[var(--cvd-gold)] text-white font-semibold' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
          >
            Seed-to-Stone Lineage
          </button>
          <button
            onClick={() => setActiveTab('CERTS')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'CERTS' ? 'bg-[var(--cvd-gold)] text-white font-semibold' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
          >
            Industrial Certifications
          </button>
          <button
            onClick={() => setActiveTab('IMPORT')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'IMPORT' ? 'bg-[var(--cvd-gold)] text-white font-semibold' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
          >
            Bulk Lab File Import
          </button>
        </div>
      </div>

      {activeTab === 'LINEAGE' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Chain Selector */}
          <div className="lg:col-span-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--cvd-muted)]" />
              <input
                type="text"
                placeholder="Search Seed, Run or Stone ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs font-mono rounded-lg border border-[var(--cvd-border)] bg-[var(--cvd-card-bg)] text-[var(--cvd-charcoal)] outline-none focus:border-[var(--cvd-gold)]"
              />
            </div>

            <div className="space-y-3">
              {filteredChains.map((chain) => {
                const isSelected = selectedChain.seedId === chain.seedId;
                return (
                  <motion.div
                    key={chain.seedId}
                    onClick={() => setSelectedChain(chain)}
                    whileHover={{ scale: 1.01 }}
                    transition={{ duration: 0.12 }}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[var(--cvd-gold)] bg-[var(--cvd-ivory)] shadow-sm'
                        : 'border-[var(--cvd-border)] bg-[var(--cvd-card-bg)] hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-[var(--cvd-charcoal)]">{chain.stoneId}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-semibold">{chain.finalColor}</span>
                    </div>
                    <div className="text-xs text-[var(--cvd-muted)] mt-1 font-mono">
                      Seed: {chain.seedId} • Run: {chain.linkedRunId}
                    </div>
                    <div className="mt-2 text-[11px] font-mono text-[var(--cvd-muted)] flex justify-between items-center pt-2 border-t border-[var(--cvd-border)]">
                      <span>Weight: {chain.asGrownCarat} ct</span>
                      <span>EPD: {chain.epdCount}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Complete Traceability Pipeline Visualizer */}
          <div className="lg:col-span-8 space-y-4">
            <div className="panel p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-3">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2">
                  <GitCommit className="w-4 h-4 text-[var(--cvd-gold)]" />
                  Full Lineage Audit Chain: {selectedChain.seedId} → {selectedChain.stoneId}
                </h3>
                <span className="text-xs font-mono text-[var(--cvd-muted)]">Verified Lab Trace</span>
              </div>

              {/* 3-Step Lifecycle Visual Pipeline */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
                {/* Stage 1: Seed Pre-growth */}
                <div className="p-4 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] relative">
                  <div className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 font-semibold inline-block mb-2">
                    Step 1: Seed Preparation
                  </div>
                  <div className="text-xs space-y-1.5 font-mono">
                    <div>ID: <strong className="text-[var(--cvd-charcoal)]">{selectedChain.seedId}</strong></div>
                    <div>Supplier: <span className="text-[var(--cvd-muted)]">{selectedChain.supplier}</span></div>
                    <div>Orientation: <span className="text-[var(--cvd-muted)]">{selectedChain.orientation}</span></div>
                    <div>Roughness (Ra): <span className="text-[var(--cvd-muted)]">{selectedChain.surfaceRoughnessRa}</span></div>
                  </div>
                  <div className="mt-3 text-[11px] bg-white/70 dark:bg-black/20 p-2 rounded border border-[var(--cvd-border)] text-[var(--cvd-muted)] italic">
                    "{selectedChain.preRunInspection}"
                  </div>
                </div>

                {/* Stage 2: Growth Run */}
                <div className="p-4 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] relative">
                  <div className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 font-semibold inline-block mb-2">
                    Step 2: Reactor Growth Run
                  </div>
                  <div className="text-xs space-y-1.5 font-mono">
                    <div>Run ID: <strong className="text-[var(--cvd-charcoal)]">{selectedChain.linkedRunId}</strong></div>
                    <div>Reactor: <span className="text-[var(--cvd-muted)]">{selectedChain.reactor}</span></div>
                    <div>Cycle: <span className="text-[var(--cvd-muted)]">72 Hours Full Plateau</span></div>
                    <div>Annotation: <span className="text-amber-600 font-medium">{selectedChain.annotatedDefectBands}</span></div>
                  </div>
                </div>

                {/* Stage 3: Finished Stone Characterization */}
                <div className="p-4 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] relative">
                  <div className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-semibold inline-block mb-2">
                    Step 3: Confirmed Characterization
                  </div>
                  <div className="text-xs space-y-1.5 font-mono">
                    <div>Stone ID: <strong className="text-emerald-600">{selectedChain.stoneId}</strong></div>
                    <div>Weight: <span className="text-[var(--cvd-charcoal)] font-semibold">{selectedChain.asGrownCarat} ct</span></div>
                    <div>Color/Clarity: <span className="text-[var(--cvd-charcoal)] font-semibold">{selectedChain.finalColor} / {selectedChain.clarity}</span></div>
                    <div>EPD Count: <span className="text-[var(--cvd-muted)]">{selectedChain.epdCount}</span></div>
                    <div>Birefringence: <span className="text-[var(--cvd-muted)]">{selectedChain.birefringence}</span></div>
                  </div>
                </div>
              </div>

              {/* Defect-Band & Layer Boundary Annotation Explorer */}
              <div className="p-4 rounded-xl border border-[var(--cvd-border)] bg-[var(--cvd-card-bg)]">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono mb-2 flex items-center gap-2">
                  <Microscope className="w-4 h-4 text-indigo-500" />
                  Crystal Depth Defect-Band Annotation (DOC-20261129-WA0005 Module 17)
                </h4>
                <p className="text-xs text-[var(--cvd-muted)] leading-relaxed mb-3">
                  Links laboratory microscope cross-polarizer birefringent bands directly to synchronized reactor telemetry timestamps to prevent repeated recipes excursions.
                </p>
                <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] font-mono text-xs flex items-center justify-between">
                  <span className="text-[var(--cvd-charcoal)]">{selectedChain.annotatedDefectBands}</span>
                  <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Synchronized with OES Logs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === 'CERTS' ? (
        /* Industrial Certifications View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {INDUSTRIAL_CERTIFICATIONS.map((cert) => (
            <motion.div
              key={cert.certNumber}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.15 }}
              className="panel p-6 space-y-4 border-t-4 border-t-[var(--cvd-gold)]"
            >
              <div className="flex items-start justify-between border-b border-[var(--cvd-border)] pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-[var(--cvd-gold)]" />
                    <span className="font-mono text-base font-bold text-[var(--cvd-charcoal)]">{cert.certNumber}</span>
                  </div>
                  <div className="text-xs text-[var(--cvd-muted)] font-mono mt-0.5">Stone ID: {cert.stoneId}</div>
                </div>
                <span className="px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                  VERIFIED
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-[var(--cvd-border)]">
                  <span className="text-[var(--cvd-muted)]">Application Specification:</span>
                  <span className="font-semibold text-[var(--cvd-charcoal)]">{cert.specType}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[var(--cvd-border)]">
                  <span className="text-[var(--cvd-muted)]">Etch Pit Density (EPD):</span>
                  <span className="font-semibold text-indigo-600">{cert.epdCount}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[var(--cvd-border)]">
                  <span className="text-[var(--cvd-muted)]">Stress Birefringence Index:</span>
                  <span className="font-semibold text-[var(--cvd-charcoal)]">{cert.birefringenceIndex}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[var(--cvd-border)]">
                  <span className="text-[var(--cvd-muted)]">Thermal Conductivity:</span>
                  <span className="font-semibold text-emerald-600">{cert.thermalConductivity}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[var(--cvd-border)]">
                  <span className="text-[var(--cvd-muted)]">Dislocation Morphology:</span>
                  <span className="font-semibold text-[var(--cvd-charcoal)]">{cert.dislocationType}</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-xs font-mono text-emerald-700">
                <ShieldCheck className="w-4 h-4 inline mr-1 text-emerald-600" />
                {cert.complianceStatus}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--cvd-border)] text-[11px] font-mono text-[var(--cvd-muted)]">
                <span>Sign-off: {cert.signoffEngineer}</span>
                <span>Issued: {cert.issueDate}</span>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        /* Bulk Lab Import Tab (Module 16/17 Requirement) */
        <div className="panel p-6 space-y-4 max-w-3xl font-mono text-xs">
          <div className="border-b border-[var(--cvd-border)] pb-3">
            <h3 className="text-sm font-bold text-[var(--cvd-charcoal)] uppercase flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[var(--cvd-gold)]" />
              Laboratory Result Entry & Bulk File Ingestion
            </h3>
            <p className="text-[var(--cvd-muted)] text-[11px] mt-1">
              Upload confirmed laboratory characterization files (.csv, .xlsx) containing EPD counts, stress birefringence maps, UV-Vis color coordinates, or photoluminescence spectra.
            </p>
          </div>

          <div 
            onClick={() => alert('Batch file processed: 14 stones matched to active runs RUN-2026-101 through 108. Verified provenance stored.')}
            className="border-2 border-dashed border-[var(--cvd-border)] rounded-xl p-8 text-center cursor-pointer hover:border-[var(--cvd-gold)] transition-colors space-y-2 bg-[var(--cvd-ivory)]"
          >
            <Microscope className="w-8 h-8 text-[var(--cvd-gold)] mx-auto opacity-70" />
            <div className="font-semibold text-[var(--cvd-charcoal)]">Click or Drag & Drop Lab Results File Here</div>
            <div className="text-[11px] text-[var(--cvd-muted)]">Supports Raman, FTIR, EPD counts, and GIA/IGI grading exports</div>
          </div>

          <div className="flex justify-between items-center pt-2">
            <span className="text-[11px] text-[var(--cvd-muted)]">Standard Template: CVD_AI_Lab_Characterization_v1.4.csv</span>
            <button 
              onClick={() => alert('Downloaded lab ingestion template.')}
              className="px-3 py-1.5 rounded-lg border border-[var(--cvd-border)] bg-[var(--cvd-card-bg)] text-[var(--cvd-charcoal)] hover:border-[var(--cvd-gold)]"
            >
              Download Template
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
