import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchForecast } from '../services/api';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';

const FORECAST_DIMENSIONS = [
  { id: 'ENERGY',           label: 'Energy Load',         chartTitle: 'FLEET ENERGY CONSUMPTION',         unit: 'kW',       metric1: 'PEAK DEMAND',      metric2: 'BASE LOAD',       metric3: 'LOAD VARIATION', sub1: 'Maximum projected load', sub2: 'Minimum projected load', sub3: 'Peak-to-trough range' },
  { id: 'GAS_DEMAND',       label: 'Gas Demand',          chartTitle: 'FLEET GAS CONSUMPTION',            unit: 'sccm',     metric1: 'PEAK GAS FLOW',    metric2: 'BASE FEEDSTOCK',  metric3: 'FLOW VARIATION', sub1: 'Maximum projected flow', sub2: 'Minimum continuous feed', sub3: 'Dynamic delivery range' },
  { id: 'PRODUCTION_OUTPUT',label: 'Production Output',   chartTitle: 'PROJECTED DIAMOND OUTPUT',         unit: 'carats',   metric1: 'PEAK PRODUCTION',  metric2: 'BASE RUN RATE',   metric3: 'EXPECTED OUTPUT', sub1: 'Maximum carat surge', sub2: 'Baseline growth yield', sub3: 'Combined batch total' },
  { id: 'DIAMOND_QUALITY',  label: 'Quality Score',       chartTitle: 'PROJECTED QUALITY INDEX',          unit: '%',        metric1: 'PEAK QUALITY',     metric2: 'MINIMUM GRADE',   metric3: 'QUALITY SPREAD', sub1: 'Maximum clarity score', sub2: 'Baseline threshold', sub3: 'Grade tolerance span' },
  { id: 'REACTOR_UTIL',     label: 'Reactor Utilization', chartTitle: 'FLEET UTILIZATION PROFILE',        unit: '%',        metric1: 'PEAK WORKLOAD',    metric2: 'BASE UTILIZATION',metric3: 'IDLE CAPACITY',   sub1: 'Maximum chamber use', sub2: 'Continuous active load', sub3: 'Standby buffer' },
  { id: 'MAINTENANCE',      label: 'Maintenance Downtime',chartTitle: 'PREDICTED MAINTENANCE DOWNTIME',   unit: 'hours',    metric1: 'MAX DOWNTIME',     metric2: 'BASE SERVICE',    metric3: 'WINDOW VARIANCE', sub1: 'Major overhaul risk', sub2: 'Routine inspection', sub3: 'Scheduling leeway' },
  { id: 'PRODUCTION_COST',  label: 'Production Cost',     chartTitle: 'PROJECTED PRODUCTION EXPENDITURE', unit: '₹/hr',     metric1: 'PEAK HOURLY COST', metric2: 'BASE RUNNING COST',metric3: 'TARIFF SPREAD', sub1: 'Peak tariff window', sub2: 'Off-peak baseline', sub3: 'Cost variance span' },
  { id: 'YIELD',            label: 'Yield Percentage',    chartTitle: 'EXPECTED MATERIAL YIELD',          unit: '%',        metric1: 'MAX RECOVERY',     metric2: 'BASE YIELD',      metric3: 'YIELD VARIANCE',  sub1: 'Optimal stoichiometry', sub2: 'Process lower limit', sub3: 'Conversion tolerance' },
  { id: 'CARBON_EMISSION',  label: 'Carbon Emissions',    chartTitle: 'CARBON EMISSIONS PROFILE',         unit: 'kg CO₂',   metric1: 'PEAK EMISSIONS',   metric2: 'BASE CO₂ DRAW',   metric3: 'EMISSION VARIANCE',sub1: 'Maximum footprint', sub2: 'Minimum clean baseline', sub3: 'Offsetting target' },
  { id: 'FEEDSTOCK_INVENT', label: 'Feedstock Inventory', chartTitle: 'MANIFOLD RESERVE DEPLETION',      unit: 'Litres',   metric1: 'INITIAL RESERVE',  metric2: 'DEPLETION FLOOR', metric3: 'RESERVE DRAWDOWN',sub1: 'Starting manifold buffer', sub2: 'Projected reserve floor', sub3: 'Buffer replenishment' },
];

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--cvd-bg)',
      border: '1px solid var(--cvd-border)',
      borderRadius: 8,
      padding: '8px 12px',
      fontSize: 12,
      boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
    }}>
      <p style={{ color: 'var(--cvd-muted)', marginBottom: 4, fontSize: 11 }}>{label}</p>
      {payload.map((p, idx) => (
        <p key={idx} style={{ color: 'var(--cvd-charcoal)', fontWeight: 500, margin: 0 }}>
          Predicted: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value} {unit}
        </p>
      ))}
    </div>
  );
}

export default function Forecasting() {
  const [activeDimension, setActiveDimension] = useState('ENERGY');
  const [timeframe, setTimeframe] = useState('24H'); // 24H, 7D, 30D

  const currentDim = FORECAST_DIMENSIONS.find(d => d.id === activeDimension) || FORECAST_DIMENSIONS[0];

  const { data: forecastRes, isLoading } = useQuery({
    queryKey: ['forecast', activeDimension, timeframe],
    queryFn: () => fetchForecast(activeDimension, timeframe, 'ALL'),
  });

  const chartData = (forecastRes?.forecasts || []).map((f, i) => {
    let cleanTime = f.time || '';
    if (!cleanTime || cleanTime.includes('NaN')) {
      if (timeframe === '24H') {
        const d = new Date(Date.now() + i * 3600000);
        cleanTime = `${String(d.getHours()).padStart(2, '0')}:00`;
      } else {
        cleanTime = `Day ${i + 1}`;
      }
    }
    return {
      ...f,
      time: cleanTime,
    };
  });

  const unit = forecastRes?.unit || currentDim.unit;
  const values = chartData.map(d => d.prediction) || [0];
  const peakVal = values.length ? Math.max(...values) : 61.2;
  const minVal  = values.length ? Math.min(...values) : 44.8;
  const variationVal = +(peakVal - minVal).toFixed(1);

  const horizonSuffix = timeframe === '24H' ? '24H' : timeframe === '7D' ? '7D' : '30D';
  const horizonText = timeframe === '24H' ? 'next 24 operating hours.' : timeframe === '7D' ? 'next 7 operating days.' : 'next 30-day operating horizon.';

  return (
    <div className="page min-w-0" style={{ padding: '28px 32px' }}>

      {/* ── Page Header ── */}
      <header className="page-header" style={{ marginBottom: 20 }}>
        <div>
          <p className="eyebrow" style={{ textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: 10, color: 'var(--cvd-muted)' }}>
            Planning Horizon
          </p>
          <h2 className="page-title" style={{ marginTop: 6, fontSize: 26, fontWeight: 500, letterSpacing: '-0.025em', color: 'var(--cvd-charcoal)' }}>
            Forecasting
          </h2>
          <p className="page-description" style={{ marginTop: 4, fontSize: 12.5, color: 'var(--cvd-muted)' }}>
            Projected load profile for the {horizonText}
          </p>
        </div>

        {/* Minimal Timeframe Toggle */}
        <div style={{ display: 'flex', gap: 6 }}>
          {['24H', '7D', '30D'].map(tf => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              style={{
                padding: '4px 10px',
                borderRadius: 5,
                fontSize: 11,
                fontWeight: 500,
                cursor: 'pointer',
                letterSpacing: '-0.01em',
                transition: 'all 0.12s ease',
                border: `1px solid ${timeframe === tf ? 'var(--cvd-charcoal)' : 'var(--cvd-border)'}`,
                background: timeframe === tf ? 'var(--cvd-charcoal)' : 'transparent',
                color: timeframe === tf ? 'var(--cvd-bg)' : 'var(--cvd-muted)',
              }}
            >
              {tf === '24H' ? '24 Hours' : tf === '7D' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>
      </header>

      {/* ── Subtle Dimension Filter Strip ── */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 24, flexWrap: 'wrap', overflowX: 'auto', paddingBottom: 2 }}>
        {FORECAST_DIMENSIONS.map(dim => {
          const isActive = activeDimension === dim.id;
          return (
            <button
              key={dim.id}
              onClick={() => setActiveDimension(dim.id)}
              style={{
                padding: '4px 10px',
                borderRadius: 5,
                fontSize: 11,
                fontWeight: 500,
                cursor: 'pointer',
                letterSpacing: '-0.01em',
                transition: 'all 0.12s ease',
                border: `1px solid ${isActive ? 'var(--cvd-charcoal)' : 'var(--cvd-border)'}`,
                background: isActive ? 'var(--cvd-charcoal)' : 'transparent',
                color: isActive ? 'var(--cvd-bg)' : 'var(--cvd-muted)',
              }}
            >
              {dim.label}
            </button>
          );
        })}
      </div>

      {/* ── Summary Metrics Strip (3 Cards Exactly Matching Screenshot) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="panel" style={{ padding: '20px 24px', borderRadius: 12 }}>
          <div style={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-muted)', marginBottom: 8 }}>
            {currentDim.metric1}
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, fontFamily: 'var(--font-mono)', letterSpacing: '-0.03em', color: 'var(--cvd-charcoal)', lineHeight: 1 }}>
            {peakVal.toFixed(1)} <span style={{ fontSize: 18, fontWeight: 500 }}>{unit}</span>
          </div>
          <p style={{ marginTop: 8, fontSize: 11, color: 'var(--cvd-muted)', margin: '8px 0 0' }}>
            {currentDim.sub1}
          </p>
        </div>

        <div className="panel" style={{ padding: '20px 24px', borderRadius: 12 }}>
          <div style={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-muted)', marginBottom: 8 }}>
            {currentDim.metric2}
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, fontFamily: 'var(--font-mono)', letterSpacing: '-0.03em', color: 'var(--cvd-charcoal)', lineHeight: 1 }}>
            {minVal.toFixed(1)} <span style={{ fontSize: 18, fontWeight: 500 }}>{unit}</span>
          </div>
          <p style={{ marginTop: 8, fontSize: 11, color: 'var(--cvd-muted)', margin: '8px 0 0' }}>
            {currentDim.sub2}
          </p>
        </div>

        <div className="panel" style={{ padding: '20px 24px', borderRadius: 12 }}>
          <div style={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-muted)', marginBottom: 8 }}>
            {currentDim.metric3}
          </div>
          <div style={{ fontSize: 28, fontWeight: 600, fontFamily: 'var(--font-mono)', letterSpacing: '-0.03em', color: 'var(--cvd-charcoal)', lineHeight: 1 }}>
            {variationVal} <span style={{ fontSize: 18, fontWeight: 500 }}>{unit}</span>
          </div>
          <p style={{ marginTop: 8, fontSize: 11, color: 'var(--cvd-muted)', margin: '8px 0 0' }}>
            {currentDim.sub3}
          </p>
        </div>
      </div>

      {/* ── Main Chart Card (Matches Exact Dark Aesthetic) ── */}
      <div className="panel" style={{ padding: '24px 28px', borderRadius: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cvd-charcoal)' }}>
            {currentDim.chartTitle} - {horizonSuffix}
          </span>
          <span style={{ fontSize: 10.5, color: 'var(--cvd-muted)', fontFamily: 'var(--font-mono)' }}>
            Predicted {unit}
          </span>
        </div>

        <div style={{ width: '100%', height: 380 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="forecastingGoldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--cvd-gold)" stopOpacity={0.12} />
                  <stop offset="95%" stopColor="var(--cvd-gold)" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--cvd-border)" />
              <XAxis
                dataKey="time"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }}
                interval={timeframe === '30D' ? 4 : timeframe === '7D' ? 0 : 2}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: 'var(--cvd-muted)' }}
                domain={['auto', 'auto']}
              />
              <Tooltip content={<CustomTooltip unit={unit} />} />
              <Area
                type="monotone"
                dataKey="prediction"
                stroke="var(--cvd-gold)"
                strokeWidth={1.8}
                fill="url(#forecastingGoldGrad)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
