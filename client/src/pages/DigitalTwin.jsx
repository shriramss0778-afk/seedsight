import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  GitBranch, Play, Pause, RotateCcw, ShieldCheck,
  CheckCircle2, AlertTriangle, Layers, Activity
} from 'lucide-react';
import { DIGITAL_TWIN_REPRESENTATION } from '../data/cvdAiData';

export default function DigitalTwin() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackHour, setPlaybackHour] = useState(24);

  const twin = DIGITAL_TWIN_REPRESENTATION['CVD-01'];

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Timestamp-Aligned Virtual Reactor Representation</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            Digital Twin & State Playback
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Non-invasive virtual representation of physical reactor configuration, actual-versus-reference comparison, and fidelity telemetry sync.
          </p>
        </div>

        {/* Fidelity Indicator (Module 10 Requirement) */}
        <div className="flex items-center gap-2.5 bg-[var(--cvd-ivory)] p-3 rounded-xl border border-[var(--cvd-border)] text-xs font-mono">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <div>
            <div className="text-[10px] text-[var(--cvd-muted)] uppercase">Digital Twin Fidelity</div>
            <div className="text-sm font-bold text-emerald-600">{twin.fidelityScore}% Complete</div>
          </div>
        </div>
      </div>

      {/* Subsystem State Representation */}
      <div className="panel p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[var(--cvd-gold)]" />
            Virtual Reactor Subsystems: {twin.reactorModel} ({twin.site})
          </h3>
          <span className="text-xs font-mono text-emerald-600 font-semibold flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live Synchronized
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(twin.subsystems).map(([key, sub]) => (
            <div key={key} className="p-4 rounded-xl bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--cvd-muted)]">{sub.label}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600">
                  {sub.status}
                </span>
              </div>
              <div className="text-base font-bold text-[var(--cvd-charcoal)]">{sub.value}</div>
              <div className="text-[11px] text-[var(--cvd-muted)] pt-1 border-t border-[var(--cvd-border)]">
                Recipe Baseline: <strong>{sub.baseline}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Historical State Playback (Module 10 Requirement) */}
      <div className="panel p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-3">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono">
              Historical State Playback Timeline (Non-Invasive Offline Review)
            </h3>
            <span className="text-xs text-[var(--cvd-muted)] font-mono">
              Replay reactor telemetry preceding defect onsets without sending physical machine commands.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--cvd-gold)] text-white font-mono text-xs font-semibold"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Play Timeline'}
            </button>
            <button
              onClick={() => setPlaybackHour(0)}
              className="p-1.5 rounded-lg border border-[var(--cvd-border)] text-[var(--cvd-muted)] hover:text-[var(--cvd-charcoal)]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Playback Slider */}
        <div className="space-y-2 font-mono text-xs">
          <div className="flex justify-between text-[var(--cvd-muted)]">
            <span>Hour 0 (Nucleation)</span>
            <span className="font-bold text-[var(--cvd-charcoal)]">Current Scrubber: Hour {playbackHour} of 72h</span>
            <span>Hour 72 (Finish)</span>
          </div>
          <input
            type="range"
            min="0"
            max="72"
            value={playbackHour}
            onChange={(e) => setPlaybackHour(Number(e.target.value))}
            className="w-full accent-[var(--cvd-gold)] cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
