import { useState } from 'react';
import { Calendar, Clock, Zap, AlertTriangle, Wind, CheckCircle2, RefreshCw, ArrowRight } from 'lucide-react';
import { SCHEDULE_DATA as INITIAL_SCHEDULE_DATA } from '../data/sampleData';

const STATUS_CFG = {
  IN_PROGRESS: { color:'var(--status-green)',  bg:'rgba(58,112,85,0.08)',   border:'rgba(58,112,85,0.2)',   label:'In Progress' },
  SCHEDULED:   { color:'var(--cvd-gold)',      bg:'rgba(184,147,90,0.08)',  border:'rgba(184,147,90,0.2)',  label:'Scheduled'   },
  MAINTENANCE: { color:'var(--status-red)',    bg:'rgba(176,64,64,0.08)',   border:'rgba(176,64,64,0.2)',   label:'Maintenance' },
  IDLE:        { color:'var(--cvd-muted)',     bg:'var(--cvd-paper)',       border:'var(--cvd-border)',     label:'Idle'        },
};

const ENERGY_CFG = {
  'Off-Peak': { color:'var(--status-green)', label:'Off-Peak (−34% cost)' },
  'Peak':     { color:'var(--status-red)',   label:'Peak (standard cost)' },
  'Mixed':    { color:'var(--status-amber)', label:'Mixed window'         },
  '—':        { color:'var(--cvd-muted)',    label:'—'                    },
};

const GAS_CFG = {
  'Nominal':  { color:'var(--status-green)', label:'Nominal Feed' },
  'Off-Peak': { color:'var(--cvd-gold)',     label:'Off-Peak Bulk Tariff' },
  'Mixed':    { color:'var(--status-amber)', label:'Mixed Feed' },
  'Isolated': { color:'var(--status-red)',   label:'Line Isolated' },
  'Ready':    { color:'var(--cvd-muted)',    label:'Purged & Ready' },
  '—':        { color:'var(--cvd-muted)',    label:'—' },
};

const INITIAL_AI_TIPS = [
  {
    id: 'tip-1',
    reactor: 'PL1-SEC1-CVD02',
    action: 'Move PL1-SEC1-CVD02 batch B-1023 to 22:00 start',
    saving: '₹3,200',
    reason: 'Off-peak electricity & bulk gas delivery window saves 34% input costs for a 14-hour cycle.',
    applyChanges: {
      slot: '22:00–08:00',
      energyWindow: 'Off-Peak',
      gasWindow: 'Off-Peak',
      priority: 1,
      status: 'SCHEDULED'
    }
  },
  {
    id: 'tip-2',
    reactor: 'PL1-SEC1-CVD03',
    action: 'Defer PL1-SEC1-CVD03 batch to post-maintenance',
    saving: 'Prevent ₹18k loss',
    reason: 'Running on degraded MFC with +7.8% drift risks non-diamond carbon defects in 2 batches.',
    applyChanges: {
      slot: 'Post-Maint (08:00)',
      recipe: 'Re-calibration & Diamond_LGD_v2',
      status: 'MAINTENANCE',
      priority: 0,
      energyWindow: '—',
      gasWindow: 'Isolated'
    }
  },
  {
    id: 'tip-3',
    reactor: 'PL1-SEC1-CVD08',
    action: 'Activate PL1-SEC1-CVD08 tonight (22:00–08:00)',
    saving: '₹9,600 revenue',
    reason: 'Off-peak idle activation generates additional carats at lowest unit utility cost.',
    applyChanges: {
      slot: '22:00–08:00',
      batch: 'B-1031 (AI-Alloc)',
      recipe: 'Diamond_LGD_Standard_v3 · CH₄:15 / H₂:300',
      energyWindow: 'Off-Peak',
      gasWindow: 'Off-Peak',
      priority: 2,
      status: 'SCHEDULED'
    }
  },
];

export default function ProductionScheduling() {
  const [schedule, setSchedule] = useState(INITIAL_SCHEDULE_DATA);
  const [appliedTips, setAppliedTips] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [optimizationSummary, setOptimizationSummary] = useState(null);

  const active = schedule.filter(s => s.status === 'IN_PROGRESS').length;
  const offPeak = schedule.filter(s => s.energyWindow === 'Off-Peak' || s.gasWindow === 'Off-Peak').length;
  const peakBatches = schedule.filter(s => s.energyWindow === 'Peak').length;
  const inMaintenance = schedule.filter(s => s.status === 'MAINTENANCE').length;

  const handleGenerateAISchedule = () => {
    setIsGenerating(true);
    setOptimizationSummary(null);

    setTimeout(() => {
      // Apply full AI schedule optimization across fleet:
      // 1. Shift peak batches to Off-Peak windows
      // 2. Put degraded reactor into maintenance/isolated state
      // 3. Put idle reactor into off-peak production queue
      // 4. Boost off-peak priority
      const optimized = schedule.map(item => {
        if (item.reactor === 'PL1-SEC1-CVD02') {
          return {
            ...item,
            slot: '22:00–08:00',
            energyWindow: 'Off-Peak',
            gasWindow: 'Off-Peak',
            priority: 1,
            status: 'SCHEDULED'
          };
        }
        if (item.reactor === 'PL1-SEC1-CVD03') {
          return {
            ...item,
            slot: 'Post-Maint (08:00)',
            recipe: 'Re-calibration & Diamond_LGD_v2',
            status: 'MAINTENANCE',
            priority: 0,
            energyWindow: '—',
            gasWindow: 'Isolated'
          };
        }
        if (item.reactor === 'PL1-SEC1-CVD08') {
          return {
            ...item,
            slot: '22:00–08:00',
            batch: 'B-1031 (AI-Alloc)',
            recipe: 'Diamond_LGD_Standard_v3 · CH₄:15 / H₂:300',
            energyWindow: 'Off-Peak',
            gasWindow: 'Off-Peak',
            priority: 2,
            status: 'SCHEDULED'
          };
        }
        if (item.energyWindow === 'Peak') {
          return {
            ...item,
            slot: '22:00–06:00',
            energyWindow: 'Off-Peak',
            gasWindow: 'Off-Peak'
          };
        }
        return item;
      });

      setSchedule(optimized);
      setAppliedTips({ 'tip-1': true, 'tip-2': true, 'tip-3': true });
      setIsGenerating(false);
      setOptimizationSummary({
        totalSavings: '₹30,800',
        peakReduction: '100% Peak Avoidance',
        caratYield: '+14.2 ct',
        co2Saved: '42.8 kg CO₂e',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }, 900);
  };

  const handleApplyTip = (tip) => {
    if (appliedTips[tip.id]) return;

    setSchedule(prev => prev.map(item => {
      if (item.reactor === tip.reactor) {
        return { ...item, ...tip.applyChanges };
      }
      return item;
    }));

    setAppliedTips(prev => ({ ...prev, [tip.id]: true }));
  };

  const handleResetSchedule = () => {
    setSchedule(INITIAL_SCHEDULE_DATA);
    setAppliedTips({});
    setOptimizationSummary(null);
  };

  return (
    <div className="page min-w-0">
      <header className="page-header">
        <div>
          <p className="eyebrow">AI schedule optimisation</p>
          <h2 className="page-title" style={{ marginTop:8 }}>Production Scheduling Optimizer</h2>
          <p className="page-description">
            Optimise reactor production schedules by reactor availability, energy and gas pricing windows, maintenance schedules, and production targets.
          </p>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          {optimizationSummary && (
            <button 
              onClick={handleResetSchedule} 
              className="button-secondary" 
              style={{ fontSize:12, padding:'7px 12px' }}
              title="Reset to default baseline schedule"
            >
              <RefreshCw style={{ width:12, height:12, marginRight:6 }} /> Reset
            </button>
          )}
          <button 
            onClick={handleGenerateAISchedule} 
            disabled={isGenerating}
            className="button-primary"
            style={{ 
              display:'inline-flex', 
              alignItems:'center', 
              gap:6,
              cursor: isGenerating ? 'not-allowed' : 'pointer',
              opacity: isGenerating ? 0.8 : 1
            }}
          >
            {isGenerating ? (
              <>
                <RefreshCw className="animate-spin" style={{ width:13, height:13 }} />
                <span>Optimizing Schedule...</span>
              </>
            ) : (
              <span>Generate AI Schedule</span>
            )}
          </button>
        </div>
      </header>

      {/* AI Optimization Feedback Banner */}
      {optimizationSummary && (
        <div style={{
          padding: '14px 18px',
          marginBottom: 20,
          background: 'rgba(58,112,85,0.08)',
          border: '1px solid rgba(58,112,85,0.25)',
          borderRadius: 8,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 style={{ width: 18, height: 18, color: 'var(--status-green)' }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--status-green)' }}>
                AI Schedule Generated & Applied ({optimizationSummary.timestamp})
              </div>
              <div style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>
                Shifted loads to off-peak utility tariffs, isolated degraded MFC lines, and activated idle capacity.
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>
              Projected Gain: <strong style={{ color: 'var(--status-green)' }}>{optimizationSummary.totalSavings}</strong>
            </span>
            <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>
              Output: <strong style={{ color: 'var(--cvd-gold)' }}>{optimizationSummary.caratYield}</strong>
            </span>
            <span style={{ fontSize: 11, color: 'var(--cvd-muted)' }}>
              Tariff Compliance: <strong style={{ color: 'var(--status-green)' }}>{optimizationSummary.peakReduction}</strong>
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label:'Active Batches',      value:active,          sub:'Currently running',         color:'var(--status-green)' },
          { label:'Off-Peak Scheduled',  value:offPeak,         sub:'Low-cost utility window',   color:'var(--cvd-gold)'     },
          { label:'In Maintenance',      value:inMaintenance,    sub:'Offline or recalibrating',  color:'var(--status-amber)' },
          { label:'Peak Demand Batches', value:peakBatches,     sub: peakBatches === 0 ? 'Zero peak penalties' : 'Can be rescheduled', color: peakBatches === 0 ? 'var(--status-green)' : 'var(--status-amber)' },
        ].map(k => (
          <div key={k.label} className="metric" style={{ padding:'18px 20px' }}>
            <div className="metric-label">{k.label}</div>
            <div className="metric-value" style={{ fontSize:26, color:k.color }}>{k.value}</div>
            <p className="metric-delta">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Schedule table */}
      <div className="panel mb-5">
        <div className="panel-header">
          <h3 className="panel-title">Current production schedule</h3>
          <span style={{ fontSize:11, color:'var(--cvd-muted)' }}>
            {optimizationSummary ? 'Optimized Schedule (Active)' : 'Today'}
          </span>
        </div>
        <div className="table-responsive">
          <table className="data-table whitespace-nowrap">
            <thead>
              <tr>
                <th>Reactor</th>
                <th>Time Slot</th>
                <th>Batch</th>
                <th>Recipe / Gas Setpoints</th>
                <th>Utility Window</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map(s => {
                const sc = STATUS_CFG[s.status] || STATUS_CFG.IDLE;
                const ec = (s.energyWindow && ENERGY_CFG[s.energyWindow]) || (s.gasWindow && GAS_CFG[s.gasWindow]) || ENERGY_CFG['—'];

                return (
                  <tr key={s.reactor}>
                    <td style={{ fontWeight:600 }}>{s.reactor}</td>
                    <td style={{ fontFamily:'var(--font-mono)', fontSize:12 }}>{s.slot}</td>
                    <td style={{ fontFamily:'var(--font-mono)', fontSize:12, color:'var(--cvd-muted)' }}>{s.batch}</td>
                    <td style={{ fontSize:12 }}>{s.recipe}</td>
                    <td>
                      <span style={{ fontSize:10, fontWeight:600, color:ec.color, background:`${ec.color}15`, border:`1px solid ${ec.color}30`, borderRadius:4, padding:'2px 7px' }}>
                        {ec.label}
                      </span>
                    </td>
                    <td>
                      {s.priority > 0 ? (
                        <span style={{ fontSize:12, fontFamily:'var(--font-mono)', fontWeight:700, color: s.priority === 1 ? 'var(--cvd-gold)' : 'var(--cvd-muted)' }}>
                          P{s.priority}
                        </span>
                      ) : '—'}
                    </td>
                    <td>
                      <span style={{ padding:'3px 8px', borderRadius:4, fontSize:9.5, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', background:sc.bg, border:`1px solid ${sc.border}`, color:sc.color }}>
                        {sc.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI scheduling tips */}
      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">AI scheduling recommendations</h3>
          <span style={{ fontSize:11, color:'var(--cvd-gold)' }}>
            ● {INITIAL_AI_TIPS.filter(t => !appliedTips[t.id]).length} pending optimisations
          </span>
        </div>
        <div style={{ padding:'16px 18px', display:'flex', flexDirection:'column', gap:10 }}>
          {INITIAL_AI_TIPS.map((s, i) => {
            const isApplied = !!appliedTips[s.id];
            return (
              <div 
                key={s.id} 
                style={{ 
                  display:'flex', 
                  gap:14, 
                  alignItems:'flex-start', 
                  padding:'14px 16px', 
                  background: isApplied ? 'rgba(58,112,85,0.06)' : 'rgba(184,147,90,0.05)', 
                  border: isApplied ? '1px solid rgba(58,112,85,0.2)' : '1px solid rgba(184,147,90,0.15)', 
                  borderRadius:10, 
                  flexWrap:'wrap' 
                }}
              >
                <div style={{ 
                  width:28, 
                  height:28, 
                  borderRadius:6, 
                  background: isApplied ? 'rgba(58,112,85,0.15)' : 'rgba(184,147,90,0.1)', 
                  display:'flex', 
                  alignItems:'center', 
                  justifyContent:'center', 
                  fontSize:12, 
                  fontWeight:700, 
                  color: isApplied ? 'var(--status-green)' : 'var(--cvd-gold)', 
                  flexShrink:0 
                }}>
                  {isApplied ? <CheckCircle2 style={{ width:14, height:14 }} /> : i + 1}
                </div>
                <div style={{ flex:1, minWidth:200 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:'var(--cvd-charcoal)', marginBottom:4 }}>
                    {s.action}
                  </div>
                  <p style={{ fontSize:12, color:'var(--cvd-muted)', margin:'0 0 6px' }}>{s.reason}</p>
                  <span style={{ fontSize:11, fontWeight:700, color:'var(--status-green)' }}>Potential: {s.saving}</span>
                </div>
                <button 
                  onClick={() => handleApplyTip(s)}
                  disabled={isApplied}
                  className={isApplied ? "button-secondary w-full sm:w-auto" : "button-primary w-full sm:w-auto"} 
                  style={{ 
                    fontSize:11, 
                    flexShrink:0,
                    cursor: isApplied ? 'default' : 'pointer',
                    opacity: isApplied ? 0.7 : 1,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  {isApplied ? (
                    <>
                      <CheckCircle2 style={{ width:12, height:12 }} /> Applied
                    </>
                  ) : (
                    <>
                      Apply <ArrowRight style={{ width:11, height:11 }} />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
