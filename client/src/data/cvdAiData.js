// ─── CVD.AI: INTELLIGENT DEFECT PREVENTION & REACTOR DECISION PLATFORM ───────
// Single Source of Truth for the 17 Standard Specification Modules (DOC-20261129-WA0005)
// Preserving all tags: [L-05], [CVD.AI], [Advanced]

// ==========================================
// PART A — MONITORING FOUNDATION
// ==========================================

// Module 1: Dashboard
export const FLEET_REACTORS = [
  { id: 'CVD-01', site: 'Surat Plant 1', bay: 'Bay A', model: 'CVD-9000 Resonant Cavity', status: 'ACTIVE', connection: 'ONLINE', riskScore: 18, riskBand: 'Low', runId: 'RUN-2026-101', recipe: 'Optima-TypeIIa-D', stage: 'Bulk Plateau (46h/72h)', operator: 'Rajesh Sharma' },
  { id: 'CVD-02', site: 'Surat Plant 1', bay: 'Bay A', model: 'CVD-9000 Resonant Cavity', status: 'ACTIVE', connection: 'ONLINE', riskScore: 22, riskBand: 'Low', runId: 'RUN-2026-102', recipe: 'Optima-TypeIIa-D', stage: 'Seed Pre-etch (8h/72h)', operator: 'Vikram Mehta' },
  { id: 'CVD-03', site: 'Surat Plant 1', bay: 'Bay B', model: 'CVD-9000 Resonant Cavity', status: 'WARNING', connection: 'ONLINE', riskScore: 78, riskBand: 'High', runId: 'RUN-2026-103', recipe: 'Optima-TypeIIa-D', stage: 'Mid Growth (34h/72h)', operator: 'Anil Desai' },
  { id: 'CVD-04', site: 'Surat Plant 1', bay: 'Bay B', model: 'CVD-8500 Bell-Jar Plasma', status: 'ACTIVE', connection: 'ONLINE', riskScore: 14, riskBand: 'Low', runId: 'RUN-2026-104', recipe: 'FastRate-G-Plus', stage: 'Cooldown (70h/72h)', operator: 'Suresh Patel' },
  { id: 'CVD-05', site: 'Surat Plant 1', bay: 'Bay C', model: 'CVD-8500 Bell-Jar Plasma', status: 'MAINTENANCE', connection: 'STANDBY', riskScore: 0, riskBand: 'None', runId: null, recipe: 'N/A', stage: 'Cathode Re-conditioning', operator: 'Deepak V.' },
  { id: 'CVD-06', site: 'Surat Plant 1', bay: 'Bay C', model: 'CVD-9000 Resonant Cavity', status: 'CRITICAL', connection: 'ONLINE', riskScore: 92, riskBand: 'Critical', runId: 'RUN-2026-105', recipe: 'Optima-TypeIIa-D', stage: 'Early Bulk (19h/72h)', operator: 'Kiran Joshi' },
  { id: 'CVD-07', site: 'Navsari Plant 2', bay: 'Bay 1', model: 'CVD-8500 Bell-Jar Plasma', status: 'ACTIVE', connection: 'ONLINE', riskScore: 16, riskBand: 'Low', runId: 'RUN-2026-106', recipe: 'Optima-TypeIIa-D', stage: 'Bulk Plateau (58h/72h)', operator: 'Rajesh Sharma' },
  { id: 'CVD-08', site: 'Navsari Plant 2', bay: 'Bay 1', model: 'CVD-9000 Resonant Cavity', status: 'ACTIVE', connection: 'ONLINE', riskScore: 25, riskBand: 'Low', runId: 'RUN-2026-107', recipe: 'FastRate-G-Plus', stage: 'Nucleation (12h/72h)', operator: 'Vikram Mehta' },
  { id: 'CVD-09', site: 'Navsari Plant 2', bay: 'Bay 2', model: 'CVD-9000 Resonant Cavity', status: 'ACTIVE', connection: 'DEGRADED', riskScore: 48, riskBand: 'Moderate', runId: 'RUN-2026-108', recipe: 'Optima-TypeIIa-D', stage: 'Mid Growth (41h/72h)', operator: 'Amit Roy' },
  { id: 'CVD-10', site: 'Navsari Plant 2', bay: 'Bay 2', model: 'CVD-8500 Bell-Jar Plasma', status: 'IDLE', connection: 'OFFLINE', riskScore: 0, riskBand: 'None', runId: null, recipe: 'N/A', stage: 'Cleaning & Leak Check', operator: 'None' },
];

export const ATTENTION_QUEUE_ITEMS = [
  { id: 'AQ-101', urgency: 'CRITICAL', reactorId: 'CVD-06', runId: 'RUN-2026-105', title: 'Early Termination Trigger Recommended', description: 'Predicted vacancy cluster rate >92% with irreversible plastic shear band. Projected energy cost exceeds stone salvage.', time: '12m ago', owner: 'Kiran Joshi', pathway: 'Terminate', action: 'Review Termination' },
  { id: 'AQ-102', urgency: 'HIGH', reactorId: 'CVD-03', runId: 'RUN-2026-103', title: 'CH4/H2 Ratio Drift (Dislocation Risk)', description: 'Methane flow drift +17.6% above baseline (17.65 vs 15.0 sccm). OES CH/H-alpha ratio exceeds 1.08.', time: '28m ago', owner: 'Anil Desai', pathway: 'Intervene', action: 'Throttle MFC-1 to 14.85 sccm' },
  { id: 'AQ-103', urgency: 'MEDIUM', reactorId: 'CVD-09', runId: 'RUN-2026-108', title: 'OES H-alpha Depletion Trend', description: 'Hydrogen radical etch capacity dropping (-12.4% vs baseline). Spectrometer window check required.', time: '1h 14m ago', owner: 'Amit Roy', pathway: 'Monitor', action: 'Inspect optical port purge' },
  { id: 'AQ-104', urgency: 'LOW', reactorId: 'CVD-02', runId: 'RUN-2026-102', title: 'Pre-Run Seed Micro-Scratch Flag', description: 'Module 17 seed record flagged polish damage on Pocket #3. Dislocation propagation risk elevated.', time: '2h 45m ago', owner: 'Vikram Mehta', pathway: 'Monitor', action: 'Acknowledge inspection notice' },
];

export const SHIFT_HANDOVER = {
  shift: 'Shift A (06:00 – 14:00 IST)',
  handoverTo: 'Shift B (14:00 – 22:00 IST)',
  supervisor: 'Rajesh Sharma',
  summary: '8 reactors active. CVD-06 flagged for critical early termination decision. CVD-03 throttled MFC setpoint. CVD-05 in cathode swap.',
  openAlertsCount: 3,
  pendingApprovalsCount: 1,
};

// Module 2: Live Monitoring
export const LIVE_TELEMETRY_FEEDS = {
  'CVD-01': {
    temperature: 915.2, // deg C
    chamberPressure: 140.4, // Torr
    microwavePower: 5.82, // kW
    reflectedPower: 0.11, // kW
    ch4Flow: 15.02, // sccm
    h2Flow: 300.1, // sccm
    gasRatio: 0.050,
    oesChEmission: 432.1,
    oesHalphaEmission: 656.3,
    oesRatio: 0.658, // CH/H-alpha
    plasmaImpedance: 48.2, // Ohms
    pipelineHealth: 'Optimal (100 Hz cadence)',
    sensorHealth: 'All Normal (Calibrated: 14d ago)',
    inWindowCompliance: 99.6, // %
    edgeBuffered: false,
    yDomain: [900, 930],
    color: '#b8935a',
  },
  'CVD-02': {
    temperature: 921.8,
    chamberPressure: 142.1,
    microwavePower: 5.88,
    reflectedPower: 0.14,
    ch4Flow: 15.15,
    h2Flow: 299.8,
    gasRatio: 0.0505,
    oesChEmission: 438.4,
    oesHalphaEmission: 654.1,
    oesRatio: 0.670,
    plasmaImpedance: 49.0,
    pipelineHealth: 'Optimal (100 Hz cadence)',
    sensorHealth: 'Seed Pocket #3 Optical Flag',
    inWindowCompliance: 97.4,
    edgeBuffered: false,
    yDomain: [905, 935],
    color: '#10b981',
  },
  'CVD-03': {
    temperature: 978.4,
    chamberPressure: 156.8,
    microwavePower: 6.45,
    reflectedPower: 0.38,
    ch4Flow: 17.65,
    h2Flow: 298.5,
    gasRatio: 0.0591,
    oesChEmission: 589.2,
    oesHalphaEmission: 541.2,
    oesRatio: 1.088,
    plasmaImpedance: 61.4,
    pipelineHealth: 'Degraded Jitter (94%)',
    sensorHealth: 'MFC-1 Zero-Point Drift (+7.8%)',
    inWindowCompliance: 71.4,
    edgeBuffered: false,
    yDomain: [950, 1000],
    color: '#f59e0b',
  },
  'CVD-04': {
    temperature: 780.5,
    chamberPressure: 110.2,
    microwavePower: 3.20,
    reflectedPower: 0.08,
    ch4Flow: 8.50,
    h2Flow: 280.0,
    gasRatio: 0.0304,
    oesChEmission: 220.0,
    oesHalphaEmission: 580.0,
    oesRatio: 0.379,
    plasmaImpedance: 42.1,
    pipelineHealth: 'Optimal (100 Hz cadence)',
    sensorHealth: 'Cooldown Cycle Active',
    inWindowCompliance: 99.1,
    edgeBuffered: false,
    yDomain: [750, 810],
    color: '#3b82f6',
  },
  'CVD-05': {
    temperature: 24.5,
    chamberPressure: 0.02,
    microwavePower: 0.0,
    reflectedPower: 0.0,
    ch4Flow: 0.0,
    h2Flow: 0.0,
    gasRatio: 0.0,
    oesChEmission: 0.0,
    oesHalphaEmission: 0.0,
    oesRatio: 0.0,
    plasmaImpedance: 0.0,
    pipelineHealth: 'Standby / Venting',
    sensorHealth: 'Chamber Vented for Cathode Swap',
    inWindowCompliance: 0.0,
    edgeBuffered: false,
    yDomain: [15, 35],
    color: '#6b7280',
  },
  'CVD-06': {
    temperature: 824.0,
    chamberPressure: 168.9,
    microwavePower: 4.95,
    reflectedPower: 0.72,
    ch4Flow: 10.82,
    h2Flow: 295.0,
    gasRatio: 0.0367,
    oesChEmission: 310.4,
    oesHalphaEmission: 420.8,
    oesRatio: 0.738,
    plasmaImpedance: 74.8,
    pipelineHealth: 'Active (Buffered during outage)',
    sensorHealth: 'Pyrometer Window Soot Warning',
    inWindowCompliance: 44.2,
    edgeBuffered: true,
    yDomain: [800, 850],
    color: '#ef4444',
  }
};

// ==========================================
// PART B — PREDICTIVE INTELLIGENCE
// ==========================================

// Module 3 & 5: Defect Prediction & Risk Intelligence
export const DEFECT_PREDICTIONS = [
  {
    reactorId: 'CVD-03',
    runId: 'RUN-2026-103',
    overallRiskScore: 78,
    riskBand: 'High',
    vacancyClusterRisk: 82, // %
    dislocationPropagationRisk: 74, // %
    processInstabilityRisk: 68, // %
    predictedAsGrownColor: 'Brownish (Fancy Light Brown)',
    confirmedLabDefect: 'Unconfirmed (Pending Run Finish)',
    severity: 'High (Defect Banding at 32h)',
    growthStage: 'Mid Growth (Hour 34 of 72)',
    projectedQualityRange: '52% - 66% Grade-A',
    modelConfidence: '91.4% (Ensemble Calibrated)',
    modelVersion: 'v2.4.1-prod',
    evidence: [
      { feature: 'CH4/H2 Ratio Drift', contribution: 44, detail: '17.65 sccm vs 15.0 sccm setpoint' },
      { feature: 'Substrate Thermal Gradient', contribution: 28, detail: '+63°C pyrometer pocket delta' },
      { feature: 'Microwave Reflection Spike', contribution: 18, detail: 'P_ref 0.38 kW at Hour 28' },
      { feature: 'Seed Micro-scratch', contribution: 10, detail: 'Pre-run inspection seed #884' },
    ],
    historicalComparison: 'Matches 2026-Q2 batch RUN-2026-084 trajectory (resulted in brown grade K)',
  },
  {
    reactorId: 'CVD-06',
    runId: 'RUN-2026-105',
    overallRiskScore: 92,
    riskBand: 'Critical',
    vacancyClusterRisk: 95,
    dislocationPropagationRisk: 89,
    processInstabilityRisk: 91,
    predictedAsGrownColor: 'Dark Brown (Severe Vacancy Conglomerate)',
    confirmedLabDefect: 'Unconfirmed',
    severity: 'Critical (Irreversible Lattice Disruption)',
    growthStage: 'Early Bulk (Hour 19 of 72)',
    projectedQualityRange: '14% - 28% Grade-A',
    modelConfidence: '96.2%',
    modelVersion: 'v2.4.1-prod',
    evidence: [
      { feature: 'Chamber Pressure Flare', contribution: 48, detail: '168.9 Torr vs 140 Torr setpoint' },
      { feature: 'Plasma Decoupling Reflection', contribution: 32, detail: 'Reflected power 0.72 kW' },
      { feature: 'Substrate Under-temperature', contribution: 20, detail: '824°C (Optimal >890°C)' },
    ],
    historicalComparison: 'High similarity to RUN-2026-061 (98% scrap yield write-off)',
  },
  {
    reactorId: 'CVD-01',
    runId: 'RUN-2026-101',
    overallRiskScore: 18,
    riskBand: 'Low',
    vacancyClusterRisk: 14,
    dislocationPropagationRisk: 19,
    processInstabilityRisk: 11,
    predictedAsGrownColor: 'Colorless (Type IIa D-F)',
    confirmedLabDefect: 'Unconfirmed',
    severity: 'Minimal (Negligible Vacancy Accumulation)',
    growthStage: 'Bulk Plateau (Hour 46 of 72)',
    projectedQualityRange: '92% - 97% Grade-A',
    modelConfidence: '94.8%',
    modelVersion: 'v2.4.1-prod',
    evidence: [
      { feature: 'Gas Stoichiometry', contribution: 6, detail: 'CH4/H2 ratio tightly within ±0.4%' },
      { feature: 'Thermal Profile', contribution: 5, detail: 'Substrate stable at 915°C ±2°C' },
    ],
    historicalComparison: 'Correlates with Golden Run GR-088 (Awarded D-Colorless VVS1)',
  }
];

// Module 4: Early Warning
export const EARLY_WARNING_ALERTS = [
  {
    id: 'EW-501',
    reactorId: 'CVD-06',
    runId: 'RUN-2026-105',
    category: 'Plasma Decoupling & Vacancy Cluster Onset',
    severity: 'Critical',
    achievedLeadTime: '5.4 Hours lead-time before macroscopic color band',
    onsetTimestamp: '2026-11-29 09:15 IST',
    duration: '2h 15m active',
    trend: 'Worsening',
    escalated: true,
    acknowledgedBy: null,
    signals: ['Microwave Reflected Power', 'Chamber Pressure', 'OES H-alpha'],
  },
  {
    id: 'EW-502',
    reactorId: 'CVD-03',
    runId: 'RUN-2026-103',
    category: 'Stoichiometric Dislocation Shift',
    severity: 'Warning',
    achievedLeadTime: '4.2 Hours lead-time',
    onsetTimestamp: '2026-11-29 08:45 IST',
    duration: '2h 45m active',
    trend: 'Worsening',
    escalated: false,
    acknowledgedBy: 'Anil Desai (Operator)',
    signals: ['MFC-1 (CH4 Flow)', 'Substrate Pyrometer', 'OES CH/H-alpha'],
  },
  {
    id: 'EW-503',
    reactorId: 'CVD-09',
    runId: 'RUN-2026-108',
    category: 'Hydrogen Radical Depletion',
    severity: 'Watch',
    achievedLeadTime: '3.6 Hours lead-time',
    onsetTimestamp: '2026-11-29 06:20 IST',
    duration: '5h 10m active',
    trend: 'Improving',
    escalated: false,
    acknowledgedBy: 'Amit Roy',
    signals: ['Spectrometer H-alpha line (656 nm)'],
  }
];

// ==========================================
// PART C — DECISION SUPPORT
// ==========================================

// Module 6: AI Recommendations
export const AI_RECOMMENDATIONS_LIST = [
  {
    id: 'REC-601',
    reactorId: 'CVD-06',
    runId: 'RUN-2026-105',
    priority: 'P1 - Immediate',
    pathway: 'TERMINATE',
    title: 'Trigger Controlled Early Termination (L-05)',
    rationale: 'Batch is at hour 19 of 72. Projected stone yield has collapsed below 18% Grade-A due to multi-vacancy clusters and dislocation tangles. Continuing the remaining 53 hours will consume ₹1,34,000 in power & gas with negligible salvage value.',
    bounds: 'Cutoff threshold: Salvage value < 1.2x Remaining Energy Spend',
    actionSuggested: 'Execute controlled cool-down recipe ABORT_PRESERVE_SEEDS. Salvage seeds for re-lapping.',
    expectedSavings: '₹1,24,000 in avoided utilities',
    responseStatus: 'PENDING_ENGINEER_APPROVAL',
    effectivenessMetric: 'Avoids 100% downstream HPHT annealing fee & machine wear',
  },
  {
    id: 'REC-602',
    reactorId: 'CVD-03',
    runId: 'RUN-2026-103',
    priority: 'P2 - High',
    pathway: 'INTERVENE',
    title: 'Throttle MFC-1 CH4 Flow from 17.65 → 14.85 sccm',
    rationale: 'Persistent ratio excursion (+17.6%) is driving sp2 defect incorporation. Throttling back to recipe bounds (14.0–15.5 sccm) restores atomic hydrogen etching balance without extinguishing the plasma ball.',
    bounds: 'Approved Range: 14.00 – 15.50 sccm (Recipe Optima-TypeIIa-D)',
    actionSuggested: 'Send recipe setpoint parameter update to PLC: CH4 = 14.85 sccm, H2 = 305 sccm.',
    expectedSavings: '₹34,000 in avoided HPHT post-treatment fee',
    responseStatus: 'ACCEPTED',
    effectivenessMetric: 'Risk Score reduced from 84 → 78 over last 90 minutes',
  },
  {
    id: 'REC-603',
    reactorId: 'CVD-09',
    runId: 'RUN-2026-108',
    priority: 'P3 - Moderate',
    pathway: 'MONITOR',
    title: 'Maintain Active Monitoring on OES Radical Ratio',
    rationale: 'Spectrometer indicates slight hydrogen dissociation decline. Impedance baseline remains within 1.5 sigma tolerance.',
    bounds: 'Watch tolerance: CH/H-alpha between 0.65 – 0.85',
    actionSuggested: 'Log cavity impedance sweep every 30 minutes. Re-check optical viewport purge.',
    expectedSavings: 'Preventative',
    responseStatus: 'DEFERRED',
    effectivenessMetric: 'Observation ongoing',
  }
];

// Module 7: Batch Decisions (4 Pathways & Early Termination Trigger L-05)
export const BATCH_DECISION_PATHWAYS = [
  { pathway: 'CONTINUE', count: 6, description: 'Growth conditions nominal. In-window compliance >95%. Expected Type IIa colorless.' },
  { pathway: 'MONITOR', count: 2, description: 'Minor non-critical deviations (OES jitter, seed surface anomaly). Continuous surveillance.' },
  { pathway: 'INTERVENE', count: 1, description: 'Parameter correction required within approved bounds to arrest defect accumulation.' },
  { pathway: 'TERMINATE', count: 1, description: 'Early termination trigger active. Remaining energy & gas cost exceeds projected crystal value.' },
];

export const EARLY_TERMINATION_TRIGGER_DATA = {
  activeTrigger: {
    reactorId: 'CVD-06',
    runId: 'RUN-2026-105',
    elapsedHours: 19,
    scheduledHours: 72,
    remainingHours: 53,
    remainingEnergyCostINR: 88400,
    remainingGasCostINR: 45600,
    totalRemainingCostINR: 134000,
    projectedStoneValueAsGrown: 8000,
    projectedStoneValuePostHpht: 18000,
    hphtTreatmentCostINR: 1750,
    netFinancialBenefitOfTerminationINR: 124250,
    safetyBoundaryNote: 'Decision is advisory. AI does not autonomously abort reactors. Plant operator execution required.',
  }
};

// ==========================================
// PART D — INVESTIGATION, SIMULATION & TREATMENT
// ==========================================

// Module 8: Growth Analytics
export const GROWTH_ANALYTICS = {
  sixMonthTrend: [
    { month: 'Jun', totalBatches: 82, brownRate: 68.2, hphtTreated: 54, avgYield: 84.1 },
    { month: 'Jul', totalBatches: 85, brownRate: 66.5, hphtTreated: 52, avgYield: 85.3 },
    { month: 'Aug', totalBatches: 89, brownRate: 63.8, hphtTreated: 49, avgYield: 87.0 },
    { month: 'Sep', totalBatches: 94, brownRate: 58.1, hphtTreated: 42, avgYield: 88.9 },
    { month: 'Oct', totalBatches: 92, brownRate: 52.4, hphtTreated: 36, avgYield: 91.2 },
    { month: 'Nov', totalBatches: 98, brownRate: 46.1, hphtTreated: 28, avgYield: 93.6 },
  ],
  goldenRuns: [
    { id: 'GR-088', reactor: 'CVD-01', recipe: 'Optima-TypeIIa-D', duration: 72, color: 'D-Colorless', clarity: 'VVS1', epd: '1.2 x 10^3 cm^-2', growthRate: '18.4 um/h' },
    { id: 'GR-074', reactor: 'CVD-07', recipe: 'Optima-TypeIIa-D', duration: 72, color: 'E-Colorless', clarity: 'VVS2', epd: '1.8 x 10^3 cm^-2', growthRate: '19.1 um/h' },
    { id: 'GR-061', reactor: 'CVD-04', recipe: 'FastRate-G-Plus', duration: 68, color: 'F-Colorless', clarity: 'VS1', epd: '3.4 x 10^3 cm^-2', growthRate: '22.0 um/h' },
  ]
};

// Module 9: Root Cause Analysis (5 Categories from L-05)
export const ROOT_CAUSE_FIVE_CATEGORIES = [
  'Excessive Growth Rate or Low Temperature',
  'Microwave Power Fluctuation',
  'Hydrogen Radical Depletion',
  'Seed Surface Quality & Damage',
  'Absence of Early Termination',
];

export const RCA_INVESTIGATIONS = [
  {
    caseId: 'RCA-2026-018',
    batchId: 'RUN-2026-084',
    reactor: 'CVD-06',
    date: '2026-11-24',
    defectObserved: 'Deep Brown Body Color with Dislocation Veining',
    categoriesLinked: ['Excessive Growth Rate or Low Temperature', 'Microwave Power Fluctuation', 'Absence of Early Termination'],
    eventSequence: [
      { time: 'Hour 14:10', event: 'Microwave reflected power surged from 0.12 kW to 0.68 kW.' },
      { time: 'Hour 14:35', event: 'Substrate pocket temperature dropped from 915°C to 820°C.' },
      { time: 'Hour 15:00', event: 'OES CH/H-alpha ratio spiked above 1.15; unmanaged carbon agglomeration.' },
      { time: 'Hour 18:00', event: 'Early termination was not approved; run completed full 72h causing ₹1.4L utility loss.' },
    ],
    hypotheses: [
      { hypothesis: 'Magnetron tuning mismatch caused plasma ball shift and thermal drop.', confidence: '94%', status: 'VALIDATED' },
      { hypothesis: 'Seed subsurface polishing defect triggered shear band propagation.', confidence: '38%', status: 'REJECTED' },
    ],
    resolution: 'Replaced magnetron circulator dummy load; set automated early termination interlock in CVD.AI.'
  },
  {
    caseId: 'RCA-2026-019',
    batchId: 'RUN-2026-087',
    reactor: 'CVD-03',
    date: '2026-11-26',
    defectObserved: 'Near-Surface Vacancy Banding & Off-Color Tint',
    categoriesLinked: ['Hydrogen Radical Depletion', 'Excessive Growth Rate or Low Temperature'],
    eventSequence: [
      { time: 'Hour 28:00', event: 'MFC-1 thermal sensor drifted; delivered 17.8 sccm CH4 vs 15.0 setpoint.' },
      { time: 'Hour 29:30', event: 'Atomic hydrogen radical flux depleted; methyl radicals dominated surface kinetics.' },
    ],
    hypotheses: [
      { hypothesis: 'Methane over-saturation suppressed hydrogen abstraction and trapped multi-vacancies.', confidence: '92%', status: 'VALIDATED' }
    ],
    resolution: 'Recalibrated MFC-1 thermal sensor and introduced automated ratio watchdog.'
  }
];

// Module 10: Digital Twin
export const DIGITAL_TWIN_REPRESENTATION = {
  'CVD-01': {
    reactorModel: 'CVD-9000 Resonant Cavity Plasma',
    site: 'Surat Plant 1 • Bay A',
    fidelityScore: 98.4, // %
    fidelityNote: 'All primary channels (pyrometer, pressure, MFC, OES, impedance) streaming valid data.',
    subsystems: {
      vacuumChamber: { label: 'Chamber Pressure', value: '140.4 Torr', baseline: '140.0 Torr', status: 'NOMINAL' },
      microwaveGenerator: { label: 'Microwave Power', value: '5.82 kW (2.45 GHz)', baseline: '5.80 kW', status: 'STABLE' },
      gasDelivery: { label: 'Gas Delivery (CH4 / H2)', value: '15.02 / 300.1 sccm', baseline: '15.0 / 300.0 sccm', status: 'CALIBRATED' },
      substrateStage: { label: 'Substrate Pocket Temp', value: '915.2°C (12 RPM)', baseline: '915.0°C', status: 'OPTIMAL' },
      oesSpectrometer: { label: 'OES Radical Ratio (CH/Hα)', value: '0.658', baseline: '0.650', status: 'SYNCHRONIZED' },
    },
    playbackTimeline: [
      { hour: '0h', temp: 900, pressure: 135, power: 5.2 },
      { hour: '12h', temp: 915, pressure: 140, power: 5.8 },
      { hour: '24h', temp: 915, pressure: 140, power: 5.8 },
      { hour: '36h', temp: 916, pressure: 141, power: 5.8 },
      { hour: '48h', temp: 915, pressure: 140, power: 5.8 },
    ]
  }
};

// Module 11: Parameter Simulator
export const SIMULATOR_DOMAINS = {
  ch4Bounds: { min: 10.0, max: 24.0, default: 15.0, unit: 'sccm' },
  h2Bounds: { min: 250.0, max: 350.0, default: 300.0, unit: 'sccm' },
  powerBounds: { min: 4.5, max: 7.5, default: 5.8, unit: 'kW' },
  tempBounds: { min: 800, max: 1050, default: 915, unit: '°C' },
  pressureBounds: { min: 110, max: 180, default: 140, unit: 'Torr' },
  safetyNotice: 'SAFETY BOUNDARY NOTICE: Simulated parameter values are non-invasive exploratory estimates and do not represent operating instructions for the physical reactor control system.'
};

// Module 12: HPHT Intelligence
export const HPHT_INTELLIGENCE_RECORDS = [
  {
    stoneId: 'DIA-2026-4401',
    batchId: 'RUN-2026-086',
    reactor: 'CVD-03',
    caratWeight: 3.42,
    asGrownColor: 'Fancy Light Brown (Grade K-L equivalent)',
    brownSeverity: 'Moderate (Vacancy-dominated clusters)',
    hphtSuitability: 'HIGH (92% transition probability to F-G)',
    treatmentCostINR: 1440, // ~$17.5 ($5.1/ct)
    projectedValuePostHphtINR: 42500,
    currentValueAsGrownINR: 18000,
    netFinancialGainINR: 23060,
    status: 'READY_FOR_SHIPMENT',
    treatmentFacility: 'Surat HPHT Tech Hub #2',
    postHphtColor: null,
  },
  {
    stoneId: 'DIA-2026-4402',
    batchId: 'RUN-2026-084',
    reactor: 'CVD-06',
    caratWeight: 4.15,
    asGrownColor: 'Dark Brown with Stress Tangles',
    brownSeverity: 'Severe (Plastic deformation & high dislocation density)',
    hphtSuitability: 'NOT_RECOMMENDED (High fracture risk, permanent residual brown)',
    treatmentCostINR: 1750,
    projectedValuePostHphtINR: 15000,
    currentValueAsGrownINR: 8000,
    netFinancialGainINR: -2000, // Negative return post risk
    status: 'SCREENED_OUT',
    treatmentFacility: 'N/A',
    postHphtColor: null,
  },
  {
    stoneId: 'DIA-2026-4390',
    batchId: 'RUN-2026-079',
    reactor: 'CVD-01',
    caratWeight: 2.85,
    asGrownColor: 'Light Brown Tint',
    brownSeverity: 'Low (Isolated vacancy defects)',
    hphtSuitability: 'TREATED',
    treatmentCostINR: 1200,
    projectedValuePostHphtINR: 38000,
    currentValueAsGrownINR: 19000,
    netFinancialGainINR: 17800,
    status: 'COMPLETED',
    treatmentFacility: 'Navsari Advanced Annealing',
    postHphtColor: 'E-Colorless (VVS2)',
  }
];

// ==========================================
// PART E — COMPARATIVE, FINANCIAL & ADMIN
// ==========================================

// Module 13: Batch Comparison
export const BATCH_COMPARISON_DATA = [
  { batchId: 'RUN-2026-088', recipe: 'Optima-TypeIIa-D', duration: '72h', ch4Avg: 15.01, tempAvg: 918, oesRatioAvg: 0.65, defectScore: 12, outcome: 'Colorless Type IIa (D-E)', yieldRate: '94.2%' },
  { batchId: 'RUN-2026-084', recipe: 'Optima-TypeIIa-D', duration: '72h', ch4Avg: 17.82, tempAvg: 982, oesRatioAvg: 1.12, defectScore: 84, outcome: 'Brown Stone (HPHT Required)', yieldRate: '58.0%' },
  { batchId: 'RUN-2026-072', recipe: 'FastRate-G-Plus', duration: '64h', ch4Avg: 16.20, tempAvg: 935, oesRatioAvg: 0.78, defectScore: 34, outcome: 'Commercial Near-Colorless (G)', yieldRate: '88.5%' },
];

// Module 14: Financial Impact (L-05)
export const FINANCIAL_IMPACT_METRICS = {
  addressableAnnualLossIndia: '₹590–₹1,230 Cr',
  plantMonthlyDefectLossINR: 1485000,
  asGrownBrownRatePercent: 64.2,
  hphtCostPerCaratINR: 420, // $5.1
  hphtAvoidedMonthlyINR: 894000,
  preventedScrapValueINR: 1240000,
  paybackPeriodMonths: '1.4 Months',
  subscriptionBilling: { activeReactors: 8, subscribedPlan: 'Per-Reactor Defect Prevention SaaS', monthlyFeeINR: 96000 },
  earlyTerminationSavingsLedger: [
    { eventId: 'TERM-094', date: '2026-11-20', reactor: 'CVD-06', batchId: 'RUN-2026-081', hoursSaved: 56, powerSavedKwh: 324.8, methaneSavedL: 485, netSavingsINR: 138600, roiCreditINR: 27720, rationale: 'Plasma decouple at hour 16; saved 56h running cost on doomed stone.' },
    { eventId: 'TERM-089', date: '2026-11-08', reactor: 'CVD-03', batchId: 'RUN-2026-073', hoursSaved: 50, powerSavedKwh: 290.0, methaneSavedL: 432, netSavingsINR: 124000, roiCreditINR: 24800, rationale: 'Thermal runaway in pocket #4; terminated to preserve seed bank.' },
  ]
};

// Module 15: Reports & Industrial Certifications (L-05)
export const GENERATED_REPORTS = [
  { id: 'REP-2026-88', title: 'Monthly Defect Prevention & Yield Audit', type: 'Production & Quality', date: '2026-11-28', status: 'VERIFIED' },
  { id: 'REP-2026-89', title: 'Post-Run Defect Analysis: RUN-2026-084', type: 'Post-Run Defect (L-05)', date: '2026-11-25', status: 'ARCHIVED' },
  { id: 'REP-2026-90', title: 'Industrial Defect Certification: DIA-2026-4401', type: 'Industrial Spec (L-05)', date: '2026-11-28', status: 'ISSUED' },
  { id: 'REP-2026-91', title: 'Early Termination ROI-Share Ledger (Q4)', type: 'Financial & Savings', date: '2026-11-27', status: 'VERIFIED' },
];

export const INDUSTRIAL_CERT_SAMPLE = {
  certNumber: 'CVD-SPEC-2026-091',
  stoneId: 'DIA-2026-4401',
  specType: 'Optical Window & Semiconductor Heat Sink',
  etchPitDensity: '1.4 x 10^3 cm^-2 (EPD Count)',
  birefringenceIndex: 'Delta-n < 1.2 x 10^-5 (Low Strain Cross-Polarizer)',
  thermalConductivity: '2,240 W/(m·K)',
  dislocationMorphology: 'Threaded <100> (Isolated, non-percolating)',
  authorityCompliance: 'Complies with SEMI-DMT-2026 CVD Diamond Specification',
  authorizedSignatory: 'Dr. S. K. Narayanan (Lead Characterization Specialist)',
};

// ==========================================
// PART F & G — GOVERNANCE & TRACEABILITY
// ==========================================

// Module 16: Settings & Governance
export const SYSTEM_SETTINGS = {
  activeModelVersion: 'v2.4.1-prod (Ensemble RF + GNN)',
  modelRollbackAvailable: 'v2.3.9-stable',
  riskBandThresholds: { low: 25, moderate: 50, high: 75, critical: 90 },
  earlyWarningTargetLeadTime: '3–6 Hours',
  siteTenant: 'Surat Diamond Park Facility #1',
  auditTrail: [
    { timestamp: '2026-11-29 09:30', user: 'Rajesh Sharma', action: 'Approved MFC-1 Throttle recommendation on CVD-03' },
    { timestamp: '2026-11-28 16:45', user: 'Dr. Narayanan', action: 'Issued Industrial Defect Certification CVD-SPEC-2026-091' },
    { timestamp: '2026-11-27 11:20', user: 'System Admin', action: 'Updated Early Termination power tariff baseline to ₹8.20/kWh' },
  ]
};

// Module 17: Characterization & Traceability (Seed -> Run -> Stone Lineage)
export const SEED_TO_STONE_CHAIN = [
  {
    seedId: 'SEED-HPHT-902',
    supplier: 'Surat Seed Vault A',
    orientation: '(100) ±0.5°',
    surfaceRoughnessRa: '0.42 nm',
    preRunInspection: 'Clean polish, zero edge chips, minor sub-surface streak #2',
    linkedRunId: 'RUN-2026-101',
    reactor: 'CVD-01',
    stoneId: 'DIA-2026-4415',
    asGrownCarat: 3.65,
    finalColor: 'D (Colorless Type IIa)',
    clarity: 'VVS1',
    epdCount: '1.1 x 10^3 cm^-2',
    birefringence: 'Negligible (clean cross-polarizer)',
    annotatedDefectBands: 'None detected across 72h plateau',
  },
  {
    seedId: 'SEED-HPHT-884',
    supplier: 'Navsari Precision Seed Co.',
    orientation: '(100) ±1.2°',
    surfaceRoughnessRa: '1.18 nm',
    preRunInspection: 'Surface micro-pit at coordinate X:4.2 Y:1.8',
    linkedRunId: 'RUN-2026-103',
    reactor: 'CVD-03',
    stoneId: 'DIA-2026-4422',
    asGrownCarat: 4.10,
    finalColor: 'Brownish (Fancy Light Brown)',
    clarity: 'VS2',
    epdCount: '8.4 x 10^4 cm^-2',
    birefringence: 'Moderate cross-hatch strain pattern',
    annotatedDefectBands: 'Defect band initiated at Hour 28 during CH4 excursion',
  }
];


// ── Backwards-compatible aliases for seamless rendering across all modules ───
export const DEFECT_MODELS_DATA = DEFECT_PREDICTIONS;
export const HPHT_STONES = HPHT_INTELLIGENCE_RECORDS;
export const FINANCIAL_EXPOSURE_SUMMARY = {
  totalExposureIndia: FINANCIAL_IMPACT_METRICS.addressableAnnualLossIndia,
  plantMonthlyLoss: FINANCIAL_IMPACT_METRICS.plantMonthlyDefectLossINR,
  asGrownBrownRate: FINANCIAL_IMPACT_METRICS.asGrownBrownRatePercent,
  hphtRemediationCostCarat: FINANCIAL_IMPACT_METRICS.hphtCostPerCaratINR,
  hphtCostAvoidedMonth: FINANCIAL_IMPACT_METRICS.hphtAvoidedMonthlyINR,
  preventedScrapValue: FINANCIAL_IMPACT_METRICS.preventedScrapValueINR,
  paybackPeriod: FINANCIAL_IMPACT_METRICS.paybackPeriodMonths,
};
export const BATCH_COMPARISON_SAMPLES = BATCH_COMPARISON_DATA;
export const GROWTH_ANALYTICS_DATA = {
  monthlyDefectRates: GROWTH_ANALYTICS.sixMonthTrend,
  goldenRuns: GROWTH_ANALYTICS.goldenRuns,
};
export const EARLY_TERMINATION_LEDGER = FINANCIAL_IMPACT_METRICS.earlyTerminationSavingsLedger.map(item => ({
  ...item,
  powerSavedKwh: item.powerSavedKwh,
  methaneSavedLitres: item.methaneSavedL,
  directFinancialSavingsINR: item.netSavingsINR,
  roiShareCreditINR: item.roiCreditINR,
}));
export const INDUSTRIAL_CERTIFICATIONS = [
  {
    certNumber: INDUSTRIAL_CERT_SAMPLE.certNumber,
    stoneId: INDUSTRIAL_CERT_SAMPLE.stoneId,
    specType: INDUSTRIAL_CERT_SAMPLE.specType,
    epdCount: INDUSTRIAL_CERT_SAMPLE.etchPitDensity,
    birefringenceIndex: INDUSTRIAL_CERT_SAMPLE.birefringenceIndex,
    thermalConductivity: INDUSTRIAL_CERT_SAMPLE.thermalConductivity,
    dislocationType: INDUSTRIAL_CERT_SAMPLE.dislocationMorphology,
    complianceStatus: INDUSTRIAL_CERT_SAMPLE.authorityCompliance,
    issueDate: '2026-11-28',
    signoffEngineer: INDUSTRIAL_CERT_SAMPLE.authorizedSignatory,
  }
];
