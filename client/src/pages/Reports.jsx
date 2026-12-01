import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText, Download, Award, ShieldCheck, FileSpreadsheet,
  Calendar, CheckCircle2, ArrowRight
} from 'lucide-react';
import { GENERATED_REPORTS, INDUSTRIAL_CERT_SAMPLE } from '../data/cvdAiData';

export default function ReportsCenter() {
  const [activeTab, setActiveTab] = useState('REPORTS'); // REPORTS, INDUSTRIAL_CERT

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Traceable Operational & Certification Reports</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            Reports & Industrial Defect Certifications
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Generates post-run defect analysis reports, early termination ROI ledgers, and per-stone industrial certifications for semiconductor heat sinks.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-xl border border-[var(--cvd-border)] text-xs font-mono">
          <button
            onClick={() => setActiveTab('REPORTS')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'REPORTS' ? 'bg-[var(--cvd-gold)] text-white font-semibold' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
          >
            Report Archive
          </button>
          <button
            onClick={() => setActiveTab('INDUSTRIAL_CERT')}
            className={`px-3 py-1.5 rounded-lg transition-all ${activeTab === 'INDUSTRIAL_CERT' ? 'bg-[var(--cvd-gold)] text-white font-semibold' : 'text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]'}`}
          >
            Industrial Defect Spec
          </button>
        </div>
      </div>

      {activeTab === 'REPORTS' ? (
        <div className="panel p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--cvd-gold)]" />
              Retained Historical Reports
            </h3>
            <span className="text-xs font-mono text-[var(--cvd-muted)]">{GENERATED_REPORTS.length} Reports</span>
          </div>

          <div className="divide-y divide-[var(--cvd-border)]">
            {GENERATED_REPORTS.map((r) => (
              <div key={r.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[var(--cvd-charcoal)] text-sm">{r.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600">
                      {r.status}
                    </span>
                  </div>
                  <div className="text-[var(--cvd-muted)] mt-1">
                    ID: {r.id} • Type: {r.type} • Date: {r.date}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] text-[var(--cvd-charcoal)] hover:border-[var(--cvd-gold)]">
                    <Download className="w-3.5 h-3.5 text-[var(--cvd-gold)]" /> PDF Export
                  </button>
                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] text-[var(--cvd-charcoal)] hover:border-[var(--cvd-gold)]">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Excel / CSV
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Industrial Defect Certification View (Module 15 /  Core Requirement) */
        <div className="panel p-6 space-y-6 border-t-4 border-t-[var(--cvd-gold)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Award className="w-6 h-6 text-[var(--cvd-gold)]" />
                <h3 className="text-xl font-bold font-mono text-[var(--cvd-charcoal)]">
                  {INDUSTRIAL_CERT_SAMPLE.certNumber}
                </h3>
              </div>
              <span className="text-xs font-mono text-[var(--cvd-muted)]">
                Stone Identity: {INDUSTRIAL_CERT_SAMPLE.stoneId}
              </span>
            </div>

            <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
              OFFICIAL CERTIFICATE
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-2">
              <span className="text-[var(--cvd-muted)]">Customer Specification Domain:</span>
              <div className="text-sm font-bold text-[var(--cvd-charcoal)]">{INDUSTRIAL_CERT_SAMPLE.specType}</div>
              <div className="pt-2 border-t border-[var(--cvd-border)] space-y-1">
                <div>Thermal Conductivity: <strong className="text-emerald-600">{INDUSTRIAL_CERT_SAMPLE.thermalConductivity}</strong></div>
                <div>Dislocation Density: <strong className="text-indigo-600">{INDUSTRIAL_CERT_SAMPLE.dislocationMorphology}</strong></div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-2">
              <span className="text-[var(--cvd-muted)]">Characterization Measurements:</span>
              <div className="pt-1 space-y-1">
                <div>Etch Pit Density (EPD): <strong>{INDUSTRIAL_CERT_SAMPLE.etchPitDensity}</strong></div>
                <div>Strain Birefringence Index: <strong>{INDUSTRIAL_CERT_SAMPLE.birefringenceIndex}</strong></div>
              </div>
              <div className="p-2.5 rounded bg-emerald-500/10 text-emerald-700 font-semibold mt-2">
                <ShieldCheck className="w-4 h-4 inline mr-1 text-emerald-600" />
                {INDUSTRIAL_CERT_SAMPLE.authorityCompliance}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[var(--cvd-border)] text-xs font-mono text-[var(--cvd-muted)]">
            <span>Authorized Signatory: {INDUSTRIAL_CERT_SAMPLE.authorizedSignatory}</span>
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--cvd-gold)] text-white font-bold hover:opacity-90">
              <Download className="w-4 h-4" /> Download Official Certification PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
