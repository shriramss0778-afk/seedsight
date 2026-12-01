// ─── Shared sample data for all feature modules ───────────────────────

export const REACTORS = [
  { id: 'CVD01', name: 'PL1-SEC1-CVD01', model: 'CVD-9000', status: 'RUNNING',     utilisation: 88, health: 85, efficiency: 87 },
  { id: 'CVD02', name: 'PL1-SEC1-CVD02', model: 'CVD-9000', status: 'RUNNING',     utilisation: 90, health: 86, efficiency: 88 },
  { id: 'CVD03', name: 'PL1-SEC1-CVD03', model: 'CVD-9000', status: 'WARNING',     utilisation: 72, health: 65, efficiency: 70 },
  { id: 'CVD04', name: 'PL1-SEC1-CVD04', model: 'CVD-8500', status: 'RUNNING',     utilisation: 85, health: 88, efficiency: 85 },
  { id: 'CVD05', name: 'PL1-SEC1-CVD05', model: 'CVD-8500', status: 'MAINTENANCE', utilisation: 0,  health: 55, efficiency: 0  },
  { id: 'CVD06', name: 'PL1-SEC1-CVD06', model: 'CVD-9000', status: 'CRITICAL',    utilisation: 45, health: 38, efficiency: 55 },
  { id: 'CVD07', name: 'PL1-SEC1-CVD07', model: 'CVD-8500', status: 'RUNNING',     utilisation: 94, health: 93, efficiency: 94 },
  { id: 'CVD08', name: 'PL1-SEC1-CVD08', model: 'CVD-9000', status: 'RUNNING',     utilisation: 96, health: 95, efficiency: 93 },
  { id: 'CVD09', name: 'PL1-SEC1-CVD09', model: 'CVD-9000', status: 'RUNNING',     utilisation: 90, health: 82, efficiency: 86 },
  { id: 'CVD10', name: 'PL1-SEC1-CVD10', model: 'CVD-8500', status: 'IDLE',        utilisation: 0,  health: 91, efficiency: 0  },
];

export const ENERGY_TREND = Array.from({ length: 24 }, (_, i) => ({
  hour: `${String(i).padStart(2,'0')}:00`,
  total: 52 + Math.sin(i / 3) * 8 + Math.random() * 3,
  gasTotal: 2200 + Math.sin(i / 3.2) * 110 + Math.random() * 30, // sccm
  gasExpenditure: 1780 + Math.sin(i / 3.2) * 90 + Math.random() * 25, // ₹/hr
  R01: 8.1 + Math.random() * 0.8,
  R02: 7.6 + Math.random() * 0.8,
  R03: 9.4 + Math.random() * 1.2,
  R04: 9.8 + Math.random() * 1.0,
  R05: 7.2 + Math.random() * 0.6,
  R06: 3.1 + Math.random() * 1.5,
  R07: 7.8 + Math.random() * 0.5,
  R08: 0,
}));

export const PRODUCTION_TREND = Array.from({ length: 14 }, (_, i) => ({
  day: `Day ${i + 1}`,
  carats: 18 + Math.random() * 6,
  cycles: 3 + (Math.random() > 0.5 ? 1 : 0),
  yield: 88 + Math.random() * 8,
  gasTotalLitres: +(1850 + Math.random() * 320).toFixed(0),
  gasLitresPerCarat: +(92 + Math.random() * 14).toFixed(1),
  gasCostPerCarat: +(115 + Math.random() * 22).toFixed(1),
}));

export const REACTOR_PRODUCTION = REACTORS.map(r => {
  const isIdle = r.status === 'IDLE' || r.status === 'MAINTENANCE';
  const carats = isIdle ? 0 : +(12 + Math.random() * 10).toFixed(2);
  const ch4Sccm = isIdle ? 0 : r.id === 'CVD03' ? 17.6 : r.id === 'CVD06' ? 10.8 : +(14.8 + Math.random() * 0.5).toFixed(2);
  const h2Sccm = isIdle ? 0 : +(298 + Math.random() * 6).toFixed(1);
  const gasLitresPerCycle = isIdle ? 0 : +((ch4Sccm + h2Sccm) * 60 * 72 / 1000).toFixed(0); // 72 hr cycle in litres
  const gasLitresPerCarat = isIdle ? 0 : +(gasLitresPerCycle / (carats || 1)).toFixed(1);
  const gasCostPerCarat = isIdle ? 0 : +(gasLitresPerCarat * 1.15).toFixed(1);
  const elecCostPerCarat = isIdle ? 0 : +(380 + Math.random() * 120).toFixed(0);

  return {
    ...r,
    carats,
    cycles: isIdle ? 0 : Math.floor(2 + Math.random() * 3),
    kwhPerCarat: isIdle ? 0 : +(18 + Math.random() * 8).toFixed(1),
    costPerCarat: isIdle ? 0 : Math.round(Number(elecCostPerCarat) + Number(gasCostPerCarat) + 60), // Electricity + Gas + Consumables
    quality: isIdle ? 0 : +(78 + Math.random() * 18).toFixed(1),
    co2kg: isIdle ? 0 : +(40 + Math.random() * 20).toFixed(1),
    ch4Sccm,
    h2Sccm,
    totalGasSccm: +(Number(ch4Sccm) + Number(h2Sccm)).toFixed(1),
    gasLitresPerCycle,
    gasLitresPerCarat,
    gasCostPerCarat,
    elecCostPerCarat,
    linePressureCh4: isIdle ? 0 : r.id === 'CVD06' ? 1.62 : +(2.4 + (Math.random() * 0.1 - 0.05)).toFixed(2),
    linePressureH2: isIdle ? 0 : +(3.8 + (Math.random() * 0.1 - 0.05)).toFixed(2),
    mfcDeviationPct: isIdle ? 0 : r.id === 'CVD03' ? 7.8 : r.id === 'CVD06' ? -14.5 : +(Math.random() * 1.2 - 0.6).toFixed(2),
    valveStatus: isIdle ? 'CLOSED' : r.id === 'CVD06' ? 'THROTTLED' : 'OPEN',
  };
});

export const MAINTENANCE_DATA = REACTORS.map(r => ({
  id: r.id,
  name: r.name,
  healthScore: r.health,
  failureProbability: +(100 - r.health * 0.9 + Math.random() * 5).toFixed(1),
  remainingLifeDays: Math.floor(r.health * 1.8 + Math.random() * 20),
  lastMaintenance: new Date(Date.now() - Math.random() * 30 * 86400000).toLocaleDateString(),
  nextDue: new Date(Date.now() + Math.random() * 45 * 86400000).toLocaleDateString(),
  gasDeliveryHealth: r.id === 'CVD03' ? 62 : r.id === 'CVD06' ? 35 : Math.min(99, r.health + 4),
  components: [
    { name: 'CH₄ Mass Flow Controller (MFC-1)', health: r.id === 'CVD03' ? 58 : r.health + 2, risk: r.id === 'CVD03' ? 'HIGH' : r.health < 70 ? 'MEDIUM' : 'LOW', param: 'Zero-point drift +7.8%' },
    { name: 'H₂ Mass Flow Controller (MFC-2)',  health: r.health + 4, risk: r.health < 65 ? 'MEDIUM' : 'LOW', param: 'Stable (±0.4 sccm)' },
    { name: 'Dual-Stage Gas Pressure Regulator', health: r.id === 'CVD06' ? 41 : r.health - 1, risk: r.id === 'CVD06' ? 'HIGH' : 'LOW', param: r.id === 'CVD06' ? 'Pressure drop 1.62 bar' : 'Nominal 2.40 bar' },
    { name: 'Pneumatic Isolation Valves & Seals', health: r.id === 'CVD06' ? 38 : r.health + 1, risk: r.id === 'CVD06' ? 'HIGH' : 'LOW', param: r.id === 'CVD06' ? 'Micro-leak detected' : 'Leak rate < 1e-9 Torr·L/s' },
    { name: 'Plasma Generator & MW Source',       health: r.health - 2, risk: r.health < 65 ? 'HIGH' : r.health < 80 ? 'MEDIUM' : 'LOW', param: 'Impedance matching normal' },
    { name: 'Vacuum Turbomolecular Pump',        health: r.health + 1, risk: 'LOW', param: 'Rotational speed nominal' },
  ],
}));

export const QUALITY_DATA = REACTORS.map(r => {
  const isIdle = r.status === 'IDLE' || r.status === 'MAINTENANCE';
  const ch4Ratio = r.id === 'CVD03' ? 0.059 : r.id === 'CVD06' ? 0.036 : 0.050;
  return {
    id: r.id,
    name: r.name,
    qualityScore: isIdle ? 0 : r.id === 'CVD06' ? 64.2 : r.id === 'CVD03' ? 78.4 : +(92 + Math.random() * 5).toFixed(1),
    clarity: r.id === 'CVD06' ? 'SI2' : r.id === 'CVD03' ? 'SI1' : ['VVS1','VVS2','VS1'][Math.floor(Math.random()*3)],
    color: r.id === 'CVD06' ? 'H' : r.id === 'CVD03' ? 'G' : ['D','E','F'][Math.floor(Math.random()*3)],
    defectRate: isIdle ? 0 : r.id === 'CVD06' ? 9.8 : r.id === 'CVD03' ? 8.3 : +(2.1 + Math.random() * 1.5).toFixed(1),
    growthRate: isIdle ? 0 : +(2.2 + Math.random() * 0.6).toFixed(2),
    uniformity: isIdle ? 0 : r.id === 'CVD03' ? 76.5 : +(88 + Math.random() * 8).toFixed(1),
    ch4H2Ratio: ch4Ratio,
    gasFlowStability: isIdle ? 0 : r.id === 'CVD03' ? 81.2 : r.id === 'CVD06' ? 62.0 : +(97.5 + Math.random() * 1.8).toFixed(1),
    sp3DiamondFraction: isIdle ? 0 : r.id === 'CVD03' ? 93.2 : r.id === 'CVD06' ? 89.1 : +(98.4 + Math.random() * 1.0).toFixed(1),
  };
});

export const ALERT_DATA = [
  { id: 1, severity: 'CRITICAL', reactor: 'PL1-SEC1-CVD06', category: 'GAS_DELIVERY', type: 'CH₄ Supply Line Pressure Loss', message: 'Manifold line pressure dropped to 1.62 bar (threshold 2.0 bar). Potential leak detected.', time: '2 min ago', status: 'ACTIVE', action: 'Inspect secondary manifold joints, pneumatic safety shutoff, and cylinder regulator.' },
  { id: 2, severity: 'WARNING',  reactor: 'PL1-SEC1-CVD03', category: 'GAS_FLOW',     type: 'MFC Calibration Drift',           message: 'CH₄ MFC-1 reading differs from command setpoint by +7.8% (17.8 vs 15.0 sccm).', time: '14 min ago', status: 'ACTIVE', action: 'Re-zero MFC calibration or switch to secondary bypass channel.' },
  { id: 3, severity: 'CRITICAL', reactor: 'PL1-SEC1-CVD06', category: 'VACUUM',       type: 'Vacuum Integrity Failure',       message: 'Chamber pressure variance detected: 22.4 Torr vs 18.0 target.', time: '25 min ago', status: 'ACTIVE', action: 'Check vacuum flange seals and turbo pump throttle gate.' },
  { id: 4, severity: 'WARNING',  reactor: 'PL1-SEC1-CVD03', category: 'QUALITY',      type: 'Excess Methane Concentration',    message: 'CH₄/H₂ ratio shifted to 1:16.9 (0.059), causing graphitic non-diamond carbon defects.', time: '1 hr ago', status: 'ACTIVE', action: 'Throttling methane setpoint down to 14.8 sccm.' },
  { id: 5, severity: 'INFO',     reactor: 'PL1-SEC1-CVD01', category: 'GAS_DELIVERY', type: 'H₂ Manifold Switchover Complete', message: 'Primary H₂ cylinder manifold bank switched automatically with zero pressure interruption.', time: '3 hr ago', status: 'RESOLVED', action: null },
  { id: 6, severity: 'INFO',     reactor: 'PL1-SEC1-CVD07', category: 'OPTIMIZATION', type: 'Optimal Gas Recipe Confirmed',   message: 'PL1-SEC1-CVD07 maintained 99.1% gas stoichiometric efficiency throughout 48h plateau.', time: '5 hr ago', status: 'RESOLVED', action: null },
];

export const SUSTAINABILITY_TREND = Array.from({ length: 12 }, (_, i) => ({
  month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
  co2: 320 - i * 8 + Math.random() * 15,
  renewable: 28 + i * 3 + Math.random() * 5,
  efficiency: 78 + i * 1.2 + Math.random() * 2,
  gasSavedLitres: +(1200 + i * 350 + Math.random() * 100).toFixed(0),
  ch4EmissionsMitigatedKg: +(18 + i * 4.2 + Math.random() * 2).toFixed(1),
}));

export const COST_BREAKDOWN = [
  { category: 'Electricity', amount: 142000, pct: 48, rateDesc: '₹0.12/kWh base grid' },
  { category: 'Gas Supply',  amount: 68000,  pct: 23, rateDesc: 'High-purity CH₄ & 6N H₂' },
  { category: 'Maintenance', amount: 38000,  pct: 13, rateDesc: 'MFCs, valves, pumps' },
  { category: 'Labour',      amount: 27000,  pct: 9,  rateDesc: 'Cleanroom operators' },
  { category: 'Consumables', amount: 21000,  pct: 7,  rateDesc: 'Seeds, polishing, fixtures' },
];

// Energy Optimization Engine — per-reactor optimization recommendations
export const ENERGY_OPTIMIZATION = [
  { id:'CVD01', name:'PL1-SEC1-CVD01', currentPower:8.8,  optimalPower:8.1,  currentTemp:845, optimalTemp:840, currentPressure:18.2, optimalPressure:18.0, currentCH4:15.2, optimalCH4:14.8, currentH2:300, optimalH2:298, energySaving:7.9,  gasSaving:3.2, qualityImpact:0,   productionImpact:0.2,  confidence:91, status:'RUNNING'  },
  { id:'CVD02', name:'PL1-SEC1-CVD02', currentPower:9.1,  optimalPower:8.3,  currentTemp:852, optimalTemp:843, currentPressure:18.8, optimalPressure:18.2, currentCH4:15.8, optimalCH4:15.0, currentH2:302, optimalH2:297, energySaving:8.8,  gasSaving:4.8, qualityImpact:0.5, productionImpact:-0.1, confidence:88, status:'RUNNING'  },
  { id:'CVD03', name:'PL1-SEC1-CVD03', currentPower:11.4, optimalPower:9.2,  currentTemp:878, optimalTemp:848, currentPressure:19.6, optimalPressure:18.4, currentCH4:17.6, optimalCH4:14.9, currentH2:306, optimalH2:298, energySaving:19.3, gasSaving:14.5, qualityImpact:2.1, productionImpact:0.8,  confidence:85, status:'WARNING'  },
  { id:'CVD04', name:'PL1-SEC1-CVD04', currentPower:10.2, optimalPower:8.9,  currentTemp:861, optimalTemp:842, currentPressure:19.1, optimalPressure:18.1, currentCH4:16.2, optimalCH4:15.1, currentH2:301, optimalH2:298, energySaving:12.7, gasSaving:6.1, qualityImpact:1.2, productionImpact:0.3,  confidence:89, status:'RUNNING'  },
  { id:'CVD05', name:'PL1-SEC1-CVD05', currentPower:8.4,  optimalPower:8.0,  currentTemp:839, optimalTemp:838, currentPressure:17.9, optimalPressure:17.9, currentCH4:14.9, optimalCH4:14.8, currentH2:299, optimalH2:298, energySaving:4.8,  gasSaving:1.5, qualityImpact:0,   productionImpact:0.1,  confidence:94, status:'RUNNING'  },
  { id:'CVD07', name:'PL1-SEC1-CVD07', currentPower:8.1,  optimalPower:8.0,  currentTemp:838, optimalTemp:837, currentPressure:17.8, optimalPressure:17.8, currentCH4:14.7, optimalCH4:14.7, currentH2:298, optimalH2:298, energySaving:1.2,  gasSaving:0.0, qualityImpact:0,   productionImpact:0,    confidence:97, status:'RUNNING'  },
];

export const SAVINGS_TIMELINE = [
  { month:'Jan', beforeKwh:68.4, afterKwh:68.4, savedKwh:0,    costSaved:0,    gasSavedLitres:0,    gasCostSaved:0    },
  { month:'Feb', beforeKwh:67.9, afterKwh:67.9, savedKwh:0,    costSaved:0,    gasSavedLitres:0,    gasCostSaved:0    },
  { month:'Mar', beforeKwh:69.2, afterKwh:69.2, savedKwh:0,    costSaved:0,    gasSavedLitres:0,    gasCostSaved:0    },
  { month:'Apr', beforeKwh:68.8, afterKwh:64.1, savedKwh:4.7,  costSaved:18800,gasSavedLitres:420,  gasCostSaved:5200  },
  { month:'May', beforeKwh:70.1, afterKwh:63.4, savedKwh:6.7,  costSaved:26800,gasSavedLitres:610,  gasCostSaved:7400  },
  { month:'Jun', beforeKwh:69.5, afterKwh:61.8, savedKwh:7.7,  costSaved:30800,gasSavedLitres:740,  gasCostSaved:9100  },
  { month:'Jul', beforeKwh:71.2, afterKwh:61.2, savedKwh:10.0, costSaved:40000,gasSavedLitres:950,  gasCostSaved:11800 },
  { month:'Aug', beforeKwh:70.8, afterKwh:60.1, savedKwh:10.7, costSaved:42800,gasSavedLitres:1020, gasCostSaved:12600 },
  { month:'Sep', beforeKwh:69.9, afterKwh:59.4, savedKwh:10.5, costSaved:42000,gasSavedLitres:1010, gasCostSaved:12400 },
  { month:'Oct', beforeKwh:70.3, afterKwh:58.8, savedKwh:11.5, costSaved:46000,gasSavedLitres:1120, gasCostSaved:13800 },
  { month:'Nov', beforeKwh:71.0, afterKwh:58.2, savedKwh:12.8, costSaved:51200,gasSavedLitres:1240, gasCostSaved:15200 },
  { month:'Dec', beforeKwh:70.6, afterKwh:57.9, savedKwh:12.7, costSaved:50800,gasSavedLitres:1230, gasCostSaved:15100 },
];

export const RECOMMENDATION_OUTCOMES = [
  { rec:'Recalibrate PL1-SEC1-CVD03 CH₄ MFC & adjust ratio', applied:true,  predictedSaving:14.5, actualSaving:13.8, success:true  },
  { rec:'Reduce PL1-SEC1-CVD03 plasma power',               applied:true,  predictedSaving:19.3, actualSaving:17.8, success:true  },
  { rec:'Adjust PL1-SEC1-CVD04 CH₄/H₂ ratio to 0.049',     applied:true,  predictedSaving:12.7, actualSaving:13.1, success:true  },
  { rec:'PL1-SEC1-CVD07 temperature & carrier gas tune',   applied:true,  predictedSaving:1.2,  actualSaving:1.1,  success:true  },
  { rec:'PL1-SEC1-CVD02 pressure & MFC-2 zero calibration', applied:false, predictedSaving:8.8,  actualSaving:null, success:null  },
  { rec:'PL1-SEC1-CVD01 cycle time reduction',              applied:true,  predictedSaving:7.9,  actualSaving:8.2,  success:true  },
];

export const BATCH_DATA = Array.from({ length: 20 }, (_, i) => ({
  id: `B-${String(1001 + i).padStart(4,'0')}`,
  reactor: `PL1-SEC1-CVD0${(i % 8) + 1}`,
  date: new Date(Date.now() - (20 - i) * 3 * 86400000).toLocaleDateString(),
  duration: +(60 + Math.random() * 36).toFixed(0),
  carats: +(3.2 + Math.random() * 2.8).toFixed(2),
  kwhPerCarat: +(17 + Math.random() * 10).toFixed(1),
  gasLitresPerCarat: +(88 + Math.random() * 22).toFixed(1),
  gasCostPerCarat: +(110 + Math.random() * 28).toFixed(0),
  quality: +(76 + Math.random() * 20).toFixed(1),
  yieldPct: +(82 + Math.random() * 14).toFixed(1),
  costPerCarat: +(520 + Math.random() * 180).toFixed(0),
  color: ['D','E','F','G','H'][Math.floor(Math.random()*5)],
  clarity: ['VVS1','VVS2','VS1','VS2','SI1'][Math.floor(Math.random()*5)],
  temp: +(835 + Math.random() * 30).toFixed(0),
  pressure: +(17.2 + Math.random() * 2.4).toFixed(1),
  ch4: +(14.6 + Math.random() * 1.8).toFixed(1),
  h2: +(298 + Math.random() * 6).toFixed(0),
  mfcStability: +(96 + Math.random() * 3.5).toFixed(1),
}));

export const MARGIN_DATA = [
  { id:'CVD01', name:'PL1-SEC1-CVD01', costPerCt:498, gasCostCt:108, sellPrice:2800, gradeMultiplier:1.0,  carats:18.4, margin:82.2, marginPct:43.1 },
  { id:'CVD02', name:'PL1-SEC1-CVD02', costPerCt:521, gasCostCt:114, sellPrice:2650, gradeMultiplier:0.95, carats:16.2, margin:74.8, marginPct:40.3 },
  { id:'CVD03', name:'PL1-SEC1-CVD03', costPerCt:648, gasCostCt:158, sellPrice:2100, gradeMultiplier:0.75, carats:11.8, margin:43.6, marginPct:30.9 },
  { id:'CVD04', name:'PL1-SEC1-CVD04', costPerCt:574, gasCostCt:122, sellPrice:2600, gradeMultiplier:0.93, carats:15.6, margin:72.2, marginPct:41.4 },
  { id:'CVD05', name:'PL1-SEC1-CVD05', costPerCt:510, gasCostCt:110, sellPrice:2720, gradeMultiplier:0.97, carats:17.1, margin:79.1, marginPct:42.5 },
  { id:'CVD06', name:'PL1-SEC1-CVD06', costPerCt:712, gasCostCt:184, sellPrice:1900, gradeMultiplier:0.68, carats:8.2,  margin:29.4, marginPct:23.4 },
  { id:'CVD07', name:'PL1-SEC1-CVD07', costPerCt:486, gasCostCt:104, sellPrice:2950, gradeMultiplier:1.05, carats:19.8, margin:91.2, marginPct:48.6 },
  { id:'CVD08', name:'PL1-SEC1-CVD08', costPerCt:505, gasCostCt:109, sellPrice:2850, gradeMultiplier:1.02, carats:17.5, margin:81.0, marginPct:42.0 },
  { id:'CVD09', name:'PL1-SEC1-CVD09', costPerCt:515, gasCostCt:112, sellPrice:2780, gradeMultiplier:0.98, carats:16.8, margin:77.5, marginPct:41.2 },
  { id:'CVD10', name:'PL1-SEC1-CVD10', costPerCt:490, gasCostCt:105, sellPrice:2900, gradeMultiplier:1.00, carats:18.0, margin:84.0, marginPct:44.0 },
];

export const SCHEDULE_DATA = [
  { reactor:'PL1-SEC1-CVD01', slot:'06:00–20:00', batch:'B-1022', recipe:'Premium-D (CH₄:14.8/H₂:298)', status:'IN_PROGRESS', gasWindow:'Nominal',  priority:2 },
  { reactor:'PL1-SEC1-CVD02', slot:'08:00–22:00', batch:'B-1023', recipe:'Standard-E (CH₄:15.0/H₂:300)', status:'IN_PROGRESS', gasWindow:'Nominal',  priority:3 },
  { reactor:'PL1-SEC1-CVD03', slot:'22:00–08:00', batch:'B-1024', recipe:'Economy-G (Throttled)',       status:'SCHEDULED',   gasWindow:'Off-Peak', priority:4 },
  { reactor:'PL1-SEC1-CVD04', slot:'00:00–14:00', batch:'B-1025', recipe:'Premium-D (CH₄:14.9/H₂:298)', status:'SCHEDULED',   gasWindow:'Off-Peak', priority:1 },
  { reactor:'PL1-SEC1-CVD05', slot:'10:00–00:00', batch:'B-1026', recipe:'Standard-F (Holding)',        status:'IN_PROGRESS', gasWindow:'Mixed',    priority:2 },
  { reactor:'PL1-SEC1-CVD06', slot:'—',           batch:'—',       recipe:'Line Purge & Seal Service',    status:'MAINTENANCE', gasWindow:'Isolated', priority:0 },
  { reactor:'PL1-SEC1-CVD07', slot:'04:00–18:00', batch:'B-1027', recipe:'Premium-D (CH₄:14.7/H₂:298)', status:'IN_PROGRESS', gasWindow:'Off-Peak', priority:1 },
  { reactor:'PL1-SEC1-CVD08', slot:'18:00–06:00', batch:'B-1028', recipe:'Standard-E (CH₄:15.0/H₂:300)', status:'SCHEDULED',   gasWindow:'Off-Peak', priority:3 },
  { reactor:'PL1-SEC1-CVD09', slot:'08:00–20:00', batch:'B-1029', recipe:'Premium-D (CH₄:14.8/H₂:298)', status:'IN_PROGRESS', gasWindow:'Nominal',  priority:2 },
  { reactor:'PL1-SEC1-CVD10', slot:'—',           batch:'—',       recipe:'Ready for Ignition',          status:'IDLE',        gasWindow:'Ready',    priority:0 },
];

export const RCA_INCIDENTS = [
  {
    id:'INC-001', date:'2 days ago', reactor:'PL1-SEC1-CVD03', type:'Gas & Energy Anomaly', severity:'HIGH',
    detected:'Energy consumption rose 22% and CH₄ flow spiked to 17.8 sccm (+18% over target).',
    rootCause:'Mass Flow Controller (MFC-CH4) zero-point calibration drift of +7.8% caused an overly rich CH₄/H₂ ratio (1:16.9), triggering plasma impedance mismatch and unburnt carbon soot.',
    factors:['MFC-CH4 thermal sensor calibration drift', 'CH₄ line pressure fluctuation (±0.4 bar)', 'Chamber carbon wall deposition'],
    resolution:'Recalibrate MFC-CH4 zero point. Rebalance CH₄/H₂ setpoint to 0.049. Perform 30-minute high-temp hydrogen plasma etch to clear carbon soot.',
    impact:'Excess gas & energy cost: ₹6,400 over incident period.',
  },
  {
    id:'INC-002', date:'5 days ago', reactor:'PL1-SEC1-CVD06', type:'Gas Line Pressure Loss & Quality Degradation', severity:'CRITICAL',
    detected:'Defect rate climbed from 3.2% to 9.8%; CH₄ secondary manifold pressure dropped to 1.62 bar.',
    rootCause:'Pneumatic valve seal degradation led to micro-leak in CH₄ supply manifold, starving the chamber of feedstock methane and creating an irregular plasma flame.',
    factors:['Sub-manifold seal degradation (leak rate 3.4e-5 Torr·L/s)', 'Pressure regulator diaphragm fatigue', 'Non-uniform diamond growth front'],
    resolution:'Isolate gas line, replace pneumatic safety valve and fluoroelastomer seals. Perform helium mass spectrometer leak check.',
    impact:'2 batches downgraded to SI2. Revenue impact: ₹24,800.',
  },
  {
    id:'INC-003', date:'9 days ago', reactor:'PL1-SEC1-CVD04', type:'H₂ Carrier Pressure Fluctuation', severity:'MEDIUM',
    detected:'Growth rate dropped 18% below target for 4 hours.',
    rootCause:'Hydrogen supply manifold primary cylinder bank regulator pressure oscillation disrupted the CH₄/H₂ equilibrium.',
    factors:['Upstream dual-stage H₂ regulator drift', 'Carrier gas velocity fluctuation', 'Delayed auto-compensation response'],
    resolution:'Replace upstream H₂ regulator. Tighten PID control loop on MFC-2 for rapid response.',
    impact:'Estimated production loss: 1.4 carats. Revenue: ₹3,920.',
  },
];

export const PROCESS_OPT = [
  { reactor:'PL1-SEC1-CVD03', parameter:'CH₄/H₂ Ratio',     current:'0.059',  optimal:'0.049',  saving:'14.5% gas & ₹4,200/mo', impact:'Defect rate reduces from 8.3% to ~2.8%, upgrading clarity to VS1.', effort:'Low', confidence:94 },
  { reactor:'PL1-SEC1-CVD06', parameter:'Line Pressure & Valve', current:'1.62 bar', optimal:'2.40 bar', saving:'100% leak seal', impact:'Restores nominal stoichiometry; stops gas wastage immediately.', effort:'Medium', confidence:98 },
  { reactor:'PL1-SEC1-CVD01', parameter:'Carrier H₂ Throttling', current:'300 sccm', optimal:'294 sccm', saving:'2.0% H₂ volume', impact:'Reduces unnecessary hydrogen venting with zero growth rate penalty.', effort:'Low', confidence:90 },
  { reactor:'PL1-SEC1-CVD04', parameter:'Growth Temperature',current:'861°C',  optimal:'842°C',  saving:'8.8% energy', impact:'Temperature reduction reduces RF power requirement by 8%.',effort:'Low', confidence:86 },
  { reactor:'PL1-SEC1-CVD05', parameter:'Pressure Profile',  current:'17.9 T', optimal:'18.3 T', saving:'4% quality',  impact:'Higher pressure improves crystal uniformity by 4%.', effort:'Medium', confidence:82 },
  { reactor:'PL1-SEC1-CVD07', parameter:'Rotation Speed',    current:'3.5 RPM',optimal:'4.2 RPM',saving:'3% quality',  impact:'Slightly higher rotation improves deposition uniformity.', effort:'Low', confidence:79 },
];

export const AI_DECISIONS = [
  {
    priority:1, category:'Gas Delivery', reactor:'PL1-SEC1-CVD06',
    title:'Emergency Gas Line Isolation — PL1-SEC1-CVD06',
    description:'CH₄ line pressure drop to 1.62 bar indicates active manifold leak or regulator failure. Immediate isolation prevents explosive gas buildup and halts batch spoilage.',
    expectedImpact:{ gas:'Prevent 450L gas loss', cost:'Save ₹28,000 in batch/leak damage', quality:'Halt defect escalation', risk:'CRITICAL' },
    urgency:'Immediate',
  },
  {
    priority:2, category:'Process Optimization', reactor:'PL1-SEC1-CVD03',
    title:'Re-zero MFC-CH4 & Correct Delivery Stoichiometry',
    description:'CH₄ flow is 17.8 sccm (+18% over target) due to MFC drift. Re-calibrating restores diamond sp3 phase fraction and saves ₹4,200/mo in gas spend.',
    expectedImpact:{ gas:'−14.5% CH₄ consumption', cost:'₹4,200/month gas savings', quality:'+2 clarity grades', risk:'LOW' },
    urgency:'Today',
  },
  {
    priority:3, category:'Energy', reactor:'PL1-SEC1-CVD03',
    title:'Optimise Reactor PL1-SEC1-CVD03 Plasma Settings',
    description:'PL1-SEC1-CVD03 is operating 22% above energy baseline. Adjusting plasma power from 11.4 kW → 9.2 kW restores efficiency.',
    expectedImpact:{ energy:'−19.3% consumption', cost:'₹18,000/month savings', quality:'No degradation', risk:'LOW' },
    urgency:'Immediate',
  },
  {
    priority:4, category:'Production', reactor:'PL1-SEC1-CVD08',
    title:'Activate PL1-SEC1-CVD08 for Off-Peak Production',
    description:'PL1-SEC1-CVD08 is idle. Off-peak energy and bulk gas tariff hours (22:00–06:00) offer 34% lower input costs.',
    expectedImpact:{ energy:'−34% power cost', cost:'₹9,600/day additional revenue', quality:'Standard-E grade expected', risk:'LOW' },
    urgency:'This week',
  },
];


export const COPILOT_SUGGESTIONS = [
  'Why is Reactor PL1-SEC1-CVD03 showing gas flow variance?',
  'Which reactor has the lowest gas consumption per carat?',
  'What is the current gas expenditure across the fleet?',
  'What maintenance is required for gas delivery valves?',
  'How can we reduce CH₄ consumption without hurting quality?',
  'Show me gas stoichiometry correlation with diamond clarity.',
];

export const COPILOT_RESPONSES = {
  'Why is Reactor PL1-SEC1-CVD03 showing gas flow variance?':
    'Reactor PL1-SEC1-CVD03 exhibits a **+7.8% MFC zero-point drift** on channel MFC-1 (CH₄), leading to an over-delivery of 17.8 sccm vs 15.0 sccm command setpoint.\n\n• Ratio: CH₄/H₂ elevated to 0.059 vs optimal 0.049\n• Defect rate: Increased to 8.3% due to unreacted graphitic carbon soot\n• Impact: Excess utility spend of ₹4,200/month\n\n**Recommendation:** Re-zero MFC-1 calibration and throttle CH₄ flow back to 14.9 sccm.',
  'Which reactor has the lowest gas consumption per carat?':
    'Based on historical growth cycles, **Reactor PL1-SEC1-CVD07** leads fleet efficiency:\n\n• Gas consumption: 88.2 Litres / carat (Fleet avg: 104.5 L/ct)\n• Gas cost: ₹104 / carat\n• Stoichiometric stability: 99.1% with zero MFC drift\n• Sp3 diamond fraction: 98.8%',
  'What is the current gas expenditure across the fleet?':
    'Fleet gas expenditure is currently **₹1,809 / hour** across 7 active reactors:\n\n• CH₄ feedstock draw: 108.5 sccm (₹293/hr)\n• H₂ carrier draw: 2,106 sccm (₹1,516/hr)\n• Gas constitutes 23% of total production cost per carat.',
  'What maintenance is required for gas delivery valves?':
    'Two immediate gas equipment maintenance actions are required:\n\n1. **PL1-SEC1-CVD06 (CRITICAL)**: CH₄ supply line pressure drop to 1.62 bar. Replace pneumatic isolation valve seals and dual-stage regulator.\n2. **PL1-SEC1-CVD03 (WARNING)**: Clean thermal sensor bypass tube and re-calibrate MFC-CH4.',
  'How can we reduce CH₄ consumption without hurting quality?':
    'Applying AI recipe recommendations saves **~14.5% methane**:\n\n1. Stagger plateau flow transitions on CVD01 & CVD04\n2. Maintain CH₄/H₂ ratio tightly at 0.049\n3. Reduce unreacted purge venting during seed pre-heat.',
  'Show me gas stoichiometry correlation with diamond clarity.':
    'Empirical correlation across 20 production batches demonstrates that maintaining CH₄/H₂ ratio between 0.048 and 0.051 yields >92% VVS1/VVS2 clarity. Ratios >0.056 trigger micro-graphitic carbon inclusions.',
};
