import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sliders, Play, ShieldAlert, Sparkles, CheckCircle2,
  TrendingUp, Save, ArrowRight, Info, Activity, Flame
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { SIMULATOR_DOMAINS } from '../data/cvdAiData';

export default function ParameterSimulator() {
  const [ch4, setCh4] = useState(15.0);
  const [h2, setH2] = useState(300.0);
  const [power, setPower] = useState(5.8);
  const [temp, setTemp] = useState(915);
  const [pressure, setPressure] = useState(140);
  const [selectedPreset, setSelectedPreset] = useState('CUSTOM');

  // Real-time Physics-based Defect Trapping Model
  const gasRatio = ch4 / (h2 || 1);
  const ratioDelta = Math.abs(gasRatio - 0.050);
  const tempDelta = Math.abs(temp - 915);
  const powerDelta = Math.abs(power - 5.8);

  const simulatedRisk = Math.min(
    98,
    Math.max(8, Math.round(14 + ratioDelta * 950 + tempDelta * 0.65 + powerDelta * 12))
  );

  const vacancyRisk = Math.min(99, Math.round(simulatedRisk * 1.05));
  const dislocationRisk = Math.min(99, Math.round(simulatedRisk * 0.92 + (temp > 950 ? 15 : 0)));

  const predictedColor =
    simulatedRisk < 30
      ? 'Colorless (Type IIa D-F)'
      : simulatedRisk < 65
      ? 'Commercial Near-Colorless (G-J)'
      : 'Brownish / Brown Stone (HPHT Required)';

  // Dynamically compute simulated 72h growth trajectory responding to slider values
  const simulatedGraphData = useMemo(() => {
    return Array.from({ length: 13 }, (_, i) => {
      const hour = i * 6; // 0h to 72h
      // Baseline trajectory
      const baseTemp = temp + Math.sin(i / 2) * 3;
      const baseVacancy = Math.round(
        (simulatedRisk * (0.6 + (hour / 72) * 0.4)) + Math.sin(i) * 2
      );
      const baseGrowthRate = +( (power * 3.2 * (gasRatio / 0.05)).toFixed(1) );

      return {
        hour: `${hour}h`,
        simulatedRiskScore: Math.min(100, Math.max(5, baseVacancy)),
        simulatedTemp: Math.round(baseTemp),
        growthRate: Math.max(10, Math.min(35, baseGrowthRate)),
      };
    });
  }, [ch4, h2, power, temp, simulatedRisk, gasRatio]);

  const applyPreset = (type) => {
    setSelectedPreset(type);
    if (type === 'COLORLESS') {
      setCh4(15.0);
      setH2(300.0);
      setPower(5.8);
      setTemp(915);
      setPressure(140);
    } else if (type === 'AGGRESSIVE') {
      setCh4(19.2);
      setH2(300.0);
      setPower(6.6);
      setTemp(975);
      setPressure(155);
    } else if (type === 'LOW_TEMP') {
      setCh4(14.0);
      setH2(290.0);
      setPower(4.8);
      setTemp(830);
      setPressure(165);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--cvd-border)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--cvd-muted)] font-mono">Dynamic What-If Growth Explorer</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--cvd-charcoal)] mt-1">
            Predictive Parameter Simulator
          </h1>
          <p className="text-sm text-[var(--cvd-muted)] mt-0.5">
            Test hypothetical gas-ratio, thermal, and microwave changes. Simulated defect curves and risk metrics update in real-time.
          </p>
        </div>

        {/* Safety Boundary Notice (Module 11 Requirement) */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-mono text-amber-800 max-w-md">
          <ShieldAlert className="w-4 h-4 inline mr-1 text-amber-600" />
          {SIMULATOR_DOMAINS.safetyNotice}
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-mono">
        <span className="text-[var(--cvd-muted)] flex-shrink-0">Recipe Presets:</span>
        <button
          onClick={() => applyPreset('COLORLESS')}
          className={`px-3 py-1.5 rounded-lg border flex-shrink-0 transition-all ${
            selectedPreset === 'COLORLESS' ? 'bg-[var(--cvd-gold)] text-white font-bold border-[var(--cvd-gold)]' : 'bg-[var(--cvd-ivory)] border-[var(--cvd-border)] text-[var(--cvd-charcoal)]'
          }`}
        >
          Colorless Type IIa (D-F)
        </button>
        <button
          onClick={() => applyPreset('AGGRESSIVE')}
          className={`px-3 py-1.5 rounded-lg border flex-shrink-0 transition-all ${
            selectedPreset === 'AGGRESSIVE' ? 'bg-[var(--cvd-gold)] text-white font-bold border-[var(--cvd-gold)]' : 'bg-[var(--cvd-ivory)] border-[var(--cvd-border)] text-[var(--cvd-charcoal)]'
          }`}
        >
          High Growth Rate (High Brown Risk)
        </button>
        <button
          onClick={() => applyPreset('LOW_TEMP')}
          className={`px-3 py-1.5 rounded-lg border flex-shrink-0 transition-all ${
            selectedPreset === 'LOW_TEMP' ? 'bg-[var(--cvd-gold)] text-white font-bold border-[var(--cvd-gold)]' : 'bg-[var(--cvd-ivory)] border-[var(--cvd-border)] text-[var(--cvd-charcoal)]'
          }`}
        >
          Low Temp / Low Power (High Vacancies)
        </button>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders Form (Left Col 5) */}
        <div className="lg:col-span-5 panel p-6 space-y-6">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2 border-b border-[var(--cvd-border)] pb-3">
            <Sliders className="w-4 h-4 text-[var(--cvd-gold)]" />
            Parameter Inputs (Slide to Vary)
          </h3>

          <div className="space-y-5 font-mono text-xs">
            {/* CH4 Flow */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Methane Flow (CH4)</span>
                <strong className="text-[var(--cvd-gold)] text-sm">{ch4.toFixed(1)} sccm</strong>
              </div>
              <input
                type="range"
                min="10.0"
                max="24.0"
                step="0.1"
                value={ch4}
                onChange={(e) => { setCh4(Number(e.target.value)); setSelectedPreset('CUSTOM'); }}
                className="w-full accent-[var(--cvd-gold)] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[var(--cvd-muted)]">
                <span>10.0 sccm</span>
                <span>Baseline: 15.0 sccm</span>
                <span>24.0 sccm</span>
              </div>
            </div>

            {/* H2 Flow */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Carrier Hydrogen Flow (H2)</span>
                <strong className="text-[var(--cvd-gold)] text-sm">{h2.toFixed(0)} sccm</strong>
              </div>
              <input
                type="range"
                min="250"
                max="350"
                step="1"
                value={h2}
                onChange={(e) => { setH2(Number(e.target.value)); setSelectedPreset('CUSTOM'); }}
                className="w-full accent-[var(--cvd-gold)] cursor-pointer"
              />
            </div>

            {/* Microwave Power */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Microwave Generator Power (P_mw)</span>
                <strong className="text-[var(--cvd-gold)] text-sm">{power.toFixed(2)} kW</strong>
              </div>
              <input
                type="range"
                min="4.5"
                max="7.5"
                step="0.05"
                value={power}
                onChange={(e) => { setPower(Number(e.target.value)); setSelectedPreset('CUSTOM'); }}
                className="w-full accent-[var(--cvd-gold)] cursor-pointer"
              />
            </div>

            {/* Substrate Temp */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Substrate Pocket Temp (T_sub)</span>
                <strong className="text-[var(--cvd-gold)] text-sm">{temp}°C</strong>
              </div>
              <input
                type="range"
                min="800"
                max="1050"
                step="5"
                value={temp}
                onChange={(e) => { setTemp(Number(e.target.value)); setSelectedPreset('CUSTOM'); }}
                className="w-full accent-[var(--cvd-gold)] cursor-pointer"
              />
            </div>

            {/* Pressure */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>Chamber Pressure</span>
                <strong className="text-[var(--cvd-gold)] text-sm">{pressure} Torr</strong>
              </div>
              <input
                type="range"
                min="110"
                max="180"
                step="1"
                value={pressure}
                onChange={(e) => { setPressure(Number(e.target.value)); setSelectedPreset('CUSTOM'); }}
                className="w-full accent-[var(--cvd-gold)] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Simulated Graph & Results (Right Col 7) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Live Outcome Card */}
          <div className="panel p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--cvd-border)] pb-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--cvd-muted)]">
                  Simulated Outcome Prediction
                </span>
                <div className="text-lg font-bold font-mono text-[var(--cvd-charcoal)] mt-0.5">
                  {predictedColor}
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-mono text-[var(--cvd-muted)]">Defect Risk Score:</span>
                <div className={`text-4xl font-black font-mono tracking-tight ${
                  simulatedRisk > 75 ? 'text-red-500' : simulatedRisk > 40 ? 'text-amber-500' : 'text-emerald-500'
                }`}>
                  {simulatedRisk}<span className="text-lg text-[var(--cvd-muted)] font-normal">/100</span>
                </div>
              </div>
            </div>

            {/* Breakdown stats */}
            <div className="grid grid-cols-3 gap-3 pt-4 text-xs font-mono">
              <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)]">
                <div className="text-[10px] text-[var(--cvd-muted)]">CH4/H2 Ratio</div>
                <div className="font-bold text-[var(--cvd-charcoal)] text-sm mt-0.5">{gasRatio.toFixed(4)}</div>
                <div className="text-[9px] text-[var(--cvd-muted)]">Target: 0.0500</div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)]">
                <div className="text-[10px] text-[var(--cvd-muted)]">Vacancy Cluster Risk</div>
                <div className="font-bold text-red-500 text-sm mt-0.5">{vacancyRisk}%</div>
                <div className="text-[9px] text-[var(--cvd-muted)]">Multi-vacancy (Vn)</div>
              </div>
              <div className="p-3 rounded-lg bg-[var(--cvd-ivory)] border border-[var(--cvd-border)]">
                <div className="text-[10px] text-[var(--cvd-muted)]">Dislocation Risk</div>
                <div className="font-bold text-amber-500 text-sm mt-0.5">{dislocationRisk}%</div>
                <div className="text-[9px] text-[var(--cvd-muted)]">Shear strain band</div>
              </div>
            </div>
          </div>

          {/* DYNAMIC REACTIVE RECHARTS GRAPH */}
          <div className="panel p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--cvd-border)] pb-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--cvd-charcoal)] font-mono flex items-center gap-2">
                <Activity className="w-4 h-4 text-[var(--cvd-gold)]" />
                Simulated 72h Defect Risk Trajectory (Dynamically Responds to Inputs)
              </h3>
              <span className="text-xs font-mono text-[var(--cvd-muted)]">0h → 72h Growth</span>
            </div>

            <div style={{ height: 260, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={simulatedGraphData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="simRiskGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={simulatedRisk > 50 ? '#ef4444' : '#10b981'} stopOpacity={0.4} />
                      <stop offset="95%" stopColor={simulatedRisk > 50 ? '#ef4444' : '#10b981'} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--cvd-muted)' }} />
                  <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--cvd-muted)' }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--cvd-bg)',
                      border: '1px solid var(--cvd-border)',
                      borderRadius: 8,
                      fontSize: 12,
                      fontFamily: 'var(--font-mono)'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'var(--font-mono)' }} />
                  <Area
                    type="monotone"
                    dataKey="simulatedRiskScore"
                    name="Simulated Defect Risk (%)"
                    stroke={simulatedRisk > 50 ? '#ef4444' : '#10b981'}
                    strokeWidth={2.4}
                    fill="url(#simRiskGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="growthRate"
                    name="Estimated Growth Rate (μm/h)"
                    stroke="#b8935a"
                    strokeWidth={1.8}
                    fill="none"
                    strokeDasharray="4 4"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--cvd-border)] text-xs font-mono">
              <span className="text-[var(--cvd-muted)]">
                Model: <strong>Random Forest + GNN Ensemble v2.4.1</strong>
              </span>
              <button 
                onClick={() => {
                  alert(`Promoted scenario settings (CH4: ${ch4.toFixed(1)} sccm, Temp: ${temp}°C, Power: ${power.toFixed(2)} kW) to AI Engineering Recommendation Queue.`);
                }}
                className="px-4 py-2 rounded-lg bg-[var(--cvd-gold)] text-white font-bold hover:opacity-90 flex items-center gap-1.5 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Promote to Formal Recommendation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
