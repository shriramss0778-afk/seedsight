import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon, Shield, Sliders, Database,
  RotateCcw, CheckCircle2, History, UserCheck
} from 'lucide-react';
import { SYSTEM_SETTINGS } from '../data/cvdAiData';

export default function SettingsCenter() {
  const [model, setModel] = useState(SYSTEM_SETTINGS.activeModelVersion);
  const [leadTime, setLeadTime] = useState(SYSTEM_SETTINGS.earlyWarningTargetLeadTime);

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Platform Governance & Model Registry</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            Platform Settings & Governance
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Manages model versions, rollback triggers, process risk bands, data source endpoints, and tamper-proof audit trails.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Model Management Card (Module 16 Requirement) */}
        <div className="lg:col-span-6 panel p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2">
              <Shield className="w-4 h-4 text-[var(--cvd-gold)]" />
              Model Management & Version Registry
            </h3>
            <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-emerald-500/10 text-emerald-600">
              ACTIVE
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] flex justify-between items-center">
              <div>
                <span className="text-[var(--cvd-muted)]">Active Production Model:</span>
                <div className="font-bold text-[var(--cvd-charcoal)] text-sm">{model}</div>
              </div>
              <span className="text-[11px] text-emerald-600 font-semibold">96.2% ROC-AUC</span>
            </div>

            <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] flex justify-between items-center">
              <div>
                <span className="text-[var(--cvd-muted)]">Available Rollback Version:</span>
                <div className="font-bold text-[var(--cvd-charcoal)]">{SYSTEM_SETTINGS.modelRollbackAvailable}</div>
              </div>
              <button className="px-3 py-1 rounded bg-amber-500/10 text-amber-600 border border-amber-500/20 font-bold hover:bg-amber-500/20">
                Trigger Rollback
              </button>
            </div>
          </div>
        </div>

        {/* Audit & Governance Log (Module 16 Requirement) */}
        <div className="lg:col-span-6 panel p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2">
              <History className="w-4 h-4 text-[var(--cvd-gold)]" />
              Tamper-Proof Audit Trail & Approvals
            </h3>
            <span className="text-xs font-mono text-[var(--cvd-muted)]">Immutable Log</span>
          </div>

          <div className="space-y-2">
            {SYSTEM_SETTINGS.auditTrail.map((log, i) => (
              <div key={i} className="p-3 rounded-lg bg-[var(--cvd-ivory)] text-xs font-mono flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-[var(--cvd-charcoal)]">{log.action}</div>
                  <div className="text-[11px] text-[var(--cvd-muted)] mt-0.5">User: {log.user}</div>
                </div>
                <span className="text-[11px] text-[var(--cvd-muted)] flex-shrink-0">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
