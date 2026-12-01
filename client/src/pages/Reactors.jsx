import { useState, useMemo } from 'react';
import {
  Activity, Gauge, Wind, Zap, Flame,
  CheckCircle2, Clock, Cpu, AlertTriangle
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { FLEET_REACTORS, LIVE_TELEMETRY_FEEDS } from '../data/cvdAiData';

export default function LiveMonitoring() {
  const [selectedReactor, setSelectedReactor] = useState('CVD-01');

  const defaultTele = {
    temperature: 915.0,
    chamberPressure: 140.0,
    microwavePower: 5.80,
    reflectedPower: 0.12,
    ch4Flow: 15.0,
    h2Flow: 300.0,
    gasRatio: 0.050,
    oesChEmission: 430.0,
    oesHalphaEmission: 656.0,
    oesRatio: 0.655,
    plasmaImpedance: 48.0,
    pipelineHealth: 'Optimal (100 Hz)',
    sensorHealth: 'All Sensors Nominal',
    inWindowCompliance: 98.5,
    edgeBuffered: false,
    yDomain: [900, 930],
    color: '#b8935a',
  };

  const telemetry = LIVE_TELEMETRY_FEEDS[selectedReactor] || defaultTele;
  const currentReactorMeta = FLEET_REACTORS.find(r => r.id === selectedReactor) || FLEET_REACTORS[0];

  // Dynamically generate reactor-specific waveform data based on selected reactor's true telemetry
  const liveChartData = useMemo(() => {
    const baseTemp = telemetry.temperature;
    const isMaintenance = selectedReactor === 'CVD-05' || baseTemp < 100;
    const yDomain = telemetry.yDomain || [Math.floor(baseTemp - 15), Math.ceil(baseTemp + 15)];

    return Array.from({ length: 24 }, (_, i) => {
      const timeStr = `${String(10 + Math.floor(i / 2)).padStart(2, '0')}:${(i % 2) * 30}:00`;

      if (isMaintenance) {
        // Cold idle chamber baseline
        return {
          time: timeStr,
          temp: +(24.0 + (Math.sin(i * 0.4) * 0.6)).toFixed(1),
          pressure: +(0.02 + Math.cos(i) * 0.005).toFixed(3),
          power: 0,
          ratio: 0,
          oesRatio: 0,
        };
      }

      if (selectedReactor === 'CVD-03') {
        // High thermal instability and overshoot
        return {
          time: timeStr,
          temp: +(baseTemp + Math.sin(i * 0.6) * 12 + (i > 12 ? 8 : -4)).toFixed(1),
          pressure: +(telemetry.chamberPressure + Math.sin(i * 0.5) * 3).toFixed(1),
          power: +(telemetry.microwavePower + Math.cos(i * 0.4) * 0.25).toFixed(2),
          ratio: +(telemetry.gasRatio + Math.sin(i * 0.3) * 0.004).toFixed(4),
          oesRatio: +(telemetry.oesRatio + Math.cos(i * 0.5) * 0.08).toFixed(3),
        };
      }

      if (selectedReactor === 'CVD-06') {
        // Degraded drop due to plasma soot and pyrometer extinction
        return {
          time: timeStr,
          temp: +(baseTemp - Math.sin(i * 0.35) * 8 - (i * 0.4)).toFixed(1),
          pressure: +(telemetry.chamberPressure + Math.cos(i * 0.4) * 4).toFixed(1),
          power: +(telemetry.microwavePower - (i * 0.02)).toFixed(2),
          ratio: +(telemetry.gasRatio + Math.sin(i * 0.2) * 0.002).toFixed(4),
          oesRatio: +(telemetry.oesRatio + Math.sin(i * 0.3) * 0.03).toFixed(3),
        };
      }

      if (selectedReactor === 'CVD-04') {
        // Steady controlled cooldown curve
        return {
          time: timeStr,
          temp: +(baseTemp - (i * 1.8) + Math.sin(i * 0.5) * 1.5).toFixed(1),
          pressure: +(telemetry.chamberPressure - (i * 0.6)).toFixed(1),
          power: +(telemetry.microwavePower * (1 - i / 30)).toFixed(2),
          ratio: 0.03,
          oesRatio: 0.38,
        };
      }

      // CVD-01, CVD-02, CVD-07, etc. - Optimal smooth steady state homoepitaxy
      return {
        time: timeStr,
        temp: +(baseTemp + Math.sin(i * 0.5) * 2.8).toFixed(1),
        pressure: +(telemetry.chamberPressure + Math.cos(i * 0.3) * 0.8).toFixed(1),
        power: +(telemetry.microwavePower + Math.sin(i * 0.4) * 0.04).toFixed(2),
        ratio: +(telemetry.gasRatio + Math.sin(i * 0.2) * 0.0005).toFixed(4),
        oesRatio: +(telemetry.oesRatio + Math.cos(i * 0.4) * 0.01).toFixed(3),
      };
    });
  }, [selectedReactor, telemetry]);

  const activeColor = telemetry.color || '#b8935a';
  const yDomain = telemetry.yDomain || [900, 930];

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Live Telemetry & OES</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-0.5">
            Physical Reactor Telemetry Feed
          </h1>
        </div>

        {/* Reactor Selector Tabs */}
        <div className="flex items-center gap-1 bg-[var(--cvd-ivory)] p-1 rounded-md border border-[var(--cvd-border)] flex-wrap text-xs font-mono">
          <span className="text-[var(--cvd-muted)] px-1.5">Reactor:</span>
          {FLEET_REACTORS.slice(0, 6).map(r => (
            <button
              key={r.id}
              onClick={() => setSelectedReactor(r.id)}
              className={`px-2.5 py-1 rounded transition-all font-mono font-medium ${
                selectedReactor === r.id
                  ? 'bg-[var(--cvd-gold)] text-white font-bold shadow-sm'
                  : 'text-[var(--cvd-charcoal)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {r.id}
            </button>
          ))}
        </div>
      </div>

      {/* Primary Measured Channels (5 Columns) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Pyrometer Temp */}
        <div className="panel p-3">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)] font-mono">
            <span>Substrate Temp (T_sub)</span>
            <Flame className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-xl font-bold font-mono mt-0.5 text-[var(--cvd-charcoal)]">
            {telemetry.temperature}°C
          </div>
          <div className="text-[10px] text-[var(--cvd-muted)] mt-0.5 font-mono">
            Tolerance: 900–930°C
          </div>
        </div>

        {/* Pressure */}
        <div className="panel p-3">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)] font-mono">
            <span>Chamber Pressure</span>
            <Gauge className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="text-xl font-bold font-mono mt-0.5 text-[var(--cvd-charcoal)]">
            {telemetry.chamberPressure} <span className="text-xs font-normal text-[var(--cvd-muted)]">Torr</span>
          </div>
          <div className="text-[10px] text-[var(--cvd-muted)] mt-0.5 font-mono">
            Baratron Capacitance
          </div>
        </div>

        {/* Microwave Power */}
        <div className="panel p-3">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)] font-mono">
            <span>Microwave Power (P_mw)</span>
            <Zap className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-xl font-bold font-mono mt-0.5 text-[var(--cvd-charcoal)]">
            {telemetry.microwavePower} <span className="text-xs font-normal text-[var(--cvd-muted)]">kW</span>
          </div>
          <div className="text-[10px] text-amber-600 mt-0.5 font-mono">
            Reflected: {telemetry.reflectedPower} kW
          </div>
        </div>

        {/* Gas Ratio */}
        <div className="panel p-3">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)] font-mono">
            <span>CH4 / H2 Ratio</span>
            <Wind className="w-3.5 h-3.5 text-purple-600" />
          </div>
          <div className="text-xl font-bold font-mono mt-0.5 text-[var(--cvd-charcoal)]">
            {telemetry.gasRatio}
          </div>
          <div className="text-[10px] text-[var(--cvd-muted)] mt-0.5 font-mono">
            {telemetry.ch4Flow} / {telemetry.h2Flow} sccm
          </div>
        </div>

        {/* OES Ratio */}
        <div className="panel p-3">
          <div className="flex items-center justify-between text-xs text-[var(--cvd-muted)] font-mono">
            <span>OES CH/Hα</span>
            <Activity className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <div className="text-xl font-bold font-mono mt-0.5 text-indigo-600">
            {telemetry.oesRatio}
          </div>
          <div className="text-[10px] text-[var(--cvd-muted)] mt-0.5 font-mono">
            Emission 431/656nm
          </div>
        </div>
      </div>

      {/* Live & Historical Trace Viewer */}
      <div className="panel p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--cvd-border)] pb-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" style={{ color: activeColor }} />
              Live Sensor & Spectrometry Traces ({selectedReactor} • {currentReactorMeta.runId || 'IDLE'})
            </h3>
            <span className="text-[11px] text-[var(--cvd-muted)] font-mono">
              Pipeline: {telemetry.pipelineHealth} • Health: {telemetry.sensorHealth}
            </span>
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--cvd-muted)]">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: activeColor }} />
            <span>100 Hz Ingestion Stream</span>
          </div>
        </div>

        <div style={{ height: 240, width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={liveChartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id={`liveTempGrad-${selectedReactor}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={activeColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={activeColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} />
              <YAxis domain={yDomain} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }} unit="°C" />
              <Tooltip
                contentStyle={{
                  background: 'var(--cvd-bg)',
                  border: '1px solid var(--cvd-border)',
                  borderRadius: 6,
                  fontSize: 11,
                  fontFamily: 'var(--font-mono)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="temp" 
                name="Pyrometer Temp (°C)" 
                stroke={activeColor} 
                strokeWidth={1.8} 
                fill={`url(#liveTempGrad-${selectedReactor})`} 
                isAnimationActive={true}
                animationDuration={250}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Growth Window Compliance Strip */}
        <div className="p-2.5 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-[var(--cvd-charcoal)] font-semibold">Growth Window Compliance: {telemetry.inWindowCompliance}%</span>
            <span className="text-[var(--cvd-muted)]">(Tolerance &lt; 2%)</span>
          </div>
          <div className="text-[var(--cvd-muted)] text-[11px]">
            Edge Buffer: <strong className={telemetry.edgeBuffered ? 'text-amber-600' : 'text-emerald-600'}>{telemetry.edgeBuffered ? 'SYNCHRONIZING' : 'ONLINE'}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
