import io from 'socket.io-client';

const isBrowser = typeof window !== 'undefined';
const isLocal = isBrowser && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_BASE_URL = import.meta.env.VITE_API_URL || (isLocal ? 'http://127.0.0.1:5000/api' : '/api');
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || (isLocal ? 'http://127.0.0.1:5000' : '/');

// Helper to fetch with timeout
async function safeFetch(url, options = {}, timeoutMs = 2000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, credentials: 'omit', signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

// ─── High-Fidelity Fallback Fleet & System Data ──────────────────────────

export const FALLBACK_REACTORS = [
  {
    id: 'PL1-SEC1-CVD01',
    name: 'PL1-SEC1-CVD01',
    status: 'RUNNING',
    model: 'Quantum CVD-9000',
    location: 'Facility A, Sector 1',
    recipe: 'Diamond_LGD_Standard_v3',
    installedAt: '2025-01-10T00:00:00.000Z',
    lastMaintenance: '2026-09-15T00:00:00.000Z',
    config: { minTemp: 820, maxTemp: 860, minPress: 16, maxPress: 20, minPower: 28, maxPower: 34, targetCh4Flow: 15.0, targetH2Flow: 300.0, targetProd: 2.8 },
    anomalies: [],
  },
  {
    id: 'PL1-SEC1-CVD02',
    name: 'PL1-SEC1-CVD02',
    status: 'RUNNING',
    model: 'Quantum CVD-9000',
    location: 'Facility A, Sector 2',
    recipe: 'Diamond_LGD_Standard_v3',
    installedAt: '2025-02-12T00:00:00.000Z',
    lastMaintenance: '2026-09-18T00:00:00.000Z',
    config: { minTemp: 820, maxTemp: 860, minPress: 16, maxPress: 20, minPower: 28, maxPower: 34, targetCh4Flow: 15.0, targetH2Flow: 300.0, targetProd: 2.8 },
    anomalies: [],
  },
  {
    id: 'PL1-SEC1-CVD03',
    name: 'PL1-SEC1-CVD03',
    status: 'WARNING',
    model: 'Quantum CVD-9000',
    location: 'Facility A, Sector 1',
    recipe: 'Diamond_LGD_HighGrowth_v2',
    installedAt: '2024-11-05T00:00:00.000Z',
    lastMaintenance: '2026-09-10T00:00:00.000Z',
    config: { minTemp: 830, maxTemp: 870, minPress: 17, maxPress: 21, minPower: 30, maxPower: 36, targetCh4Flow: 15.0, targetH2Flow: 300.0, targetProd: 3.1 },
    anomalies: [{ id: 'A03', severity: 'WARNING', category: 'GAS', parameter: 'MFC CH₄ Flow Deviation', expectedValue: 15.0, actualValue: 17.8, deviation: 18.7, detectedAt: new Date().toISOString() }],
  },
  {
    id: 'PL1-SEC1-CVD04',
    name: 'PL1-SEC1-CVD04',
    status: 'RUNNING',
    model: 'Quantum CVD-8500',
    location: 'Facility A, Sector 2',
    recipe: 'Diamond_LGD_Standard_v3',
    installedAt: '2025-03-20T00:00:00.000Z',
    lastMaintenance: '2026-09-22T00:00:00.000Z',
    config: { minTemp: 820, maxTemp: 860, minPress: 16, maxPress: 20, minPower: 28, maxPower: 34, targetCh4Flow: 15.0, targetH2Flow: 300.0, targetProd: 2.8 },
    anomalies: [],
  },
  {
    id: 'PL1-SEC1-CVD05',
    name: 'PL1-SEC1-CVD05',
    status: 'MAINTENANCE',
    model: 'Quantum CVD-8500',
    location: 'Facility A, Sector 1',
    recipe: 'Diamond_LGD_Standard_v3',
    installedAt: '2025-04-14T00:00:00.000Z',
    lastMaintenance: '2026-09-08T00:00:00.000Z',
    config: { minTemp: 820, maxTemp: 860, minPress: 16, maxPress: 20, minPower: 28, maxPower: 34, targetCh4Flow: 15.0, targetH2Flow: 300.0, targetProd: 2.8 },
    anomalies: [],
  },
  {
    id: 'PL1-SEC1-CVD06',
    name: 'PL1-SEC1-CVD06',
    status: 'CRITICAL',
    model: 'Quantum CVD-9000',
    location: 'Facility A, Sector 2',
    recipe: 'Diamond_LGD_Standard_v3',
    installedAt: '2024-09-11T00:00:00.000Z',
    lastMaintenance: '2026-08-25T00:00:00.000Z',
    config: { minTemp: 820, maxTemp: 860, minPress: 16, maxPress: 20, minPower: 28, maxPower: 34, targetCh4Flow: 15.0, targetH2Flow: 300.0, targetProd: 2.8 },
    anomalies: [
      { id: 'A06-GAS', severity: 'CRITICAL', category: 'GAS', parameter: 'CH₄ Supply Line Pressure Loss', expectedValue: 2.4, actualValue: 1.62, deviation: -32.5, detectedAt: new Date().toISOString() },
      { id: 'A06-VAC', severity: 'CRITICAL', category: 'VACUUM', parameter: 'Chamber Vacuum Pressure', expectedValue: 18.0, actualValue: 22.4, deviation: 24.4, detectedAt: new Date().toISOString() },
    ],
  },
  {
    id: 'PL1-SEC1-CVD07',
    name: 'PL1-SEC1-CVD07',
    status: 'RUNNING',
    model: 'Quantum CVD-8500',
    location: 'Facility A, Sector 1',
    recipe: 'Diamond_LGD_Premium_v4',
    installedAt: '2025-05-01T00:00:00.000Z',
    lastMaintenance: '2026-09-28T00:00:00.000Z',
    config: { minTemp: 825, maxTemp: 865, minPress: 16.5, maxPress: 20.5, minPower: 29, maxPower: 35, targetCh4Flow: 14.8, targetH2Flow: 298.0, targetProd: 3.0 },
    anomalies: [],
  },
  {
    id: 'PL1-SEC1-CVD08',
    name: 'PL1-SEC1-CVD08',
    status: 'RUNNING',
    model: 'Quantum CVD-9000',
    location: 'Facility A, Sector 2',
    recipe: 'Diamond_LGD_Standard_v3',
    installedAt: '2025-05-18T00:00:00.000Z',
    lastMaintenance: '2026-09-20T00:00:00.000Z',
    config: { minTemp: 820, maxTemp: 860, minPress: 16, maxPress: 20, minPower: 28, maxPower: 34, targetCh4Flow: 15.0, targetH2Flow: 300.0, targetProd: 2.8 },
    anomalies: [],
  },
  {
    id: 'PL1-SEC1-CVD09',
    name: 'PL1-SEC1-CVD09',
    status: 'RUNNING',
    model: 'Quantum CVD-9000',
    location: 'Facility A, Sector 1',
    recipe: 'Diamond_LGD_Standard_v3',
    installedAt: '2025-06-02T00:00:00.000Z',
    lastMaintenance: '2026-09-25T00:00:00.000Z',
    config: { minTemp: 820, maxTemp: 860, minPress: 16, maxPress: 20, minPower: 28, maxPower: 34, targetCh4Flow: 15.0, targetH2Flow: 300.0, targetProd: 2.8 },
    anomalies: [],
  },
  {
    id: 'PL1-SEC1-CVD10',
    name: 'PL1-SEC1-CVD10',
    status: 'IDLE',
    model: 'Quantum CVD-8500',
    location: 'Facility A, Sector 2',
    recipe: 'Diamond_LGD_Standard_v3',
    installedAt: '2025-06-20T00:00:00.000Z',
    lastMaintenance: '2026-10-01T00:00:00.000Z',
    config: { minTemp: 820, maxTemp: 860, minPress: 16, maxPress: 20, minPower: 28, maxPower: 34, targetCh4Flow: 15.0, targetH2Flow: 300.0, targetProd: 2.8 },
    anomalies: [],
  },
];

const FALLBACK_ANOMALIES = [
  {
    id: 'ANOM-001',
    reactorId: 'PL1-SEC1-CVD03',
    reactor: { name: 'PL1-SEC1-CVD03' },
    category: 'GAS',
    parameter: 'MFC CH₄ Flow Deviation',
    expectedValue: 15.0,
    actualValue: 17.8,
    deviation: 18.7,
    severity: 'WARNING',
    confidence: 96.4,
    possibleCause: 'Mass flow controller (MFC-CH4) zero-point drift or valve seat contamination',
    status: 'OPEN',
    detectedAt: new Date(Date.now() - 14 * 60000).toISOString(),
  },
  {
    id: 'ANOM-002',
    reactorId: 'PL1-SEC1-CVD06',
    reactor: { name: 'PL1-SEC1-CVD06' },
    category: 'GAS',
    parameter: 'CH₄ Supply Line Pressure Loss',
    expectedValue: 2.4,
    actualValue: 1.62,
    deviation: -32.5,
    severity: 'CRITICAL',
    confidence: 98.2,
    possibleCause: 'Potential micro-leak in secondary delivery manifold or failing dual-stage regulator',
    status: 'OPEN',
    detectedAt: new Date(Date.now() - 25 * 60000).toISOString(),
  },
  {
    id: 'ANOM-003',
    reactorId: 'PL1-SEC1-CVD06',
    reactor: { name: 'PL1-SEC1-CVD06' },
    category: 'VACUUM',
    parameter: 'Chamber Vacuum Pressure',
    expectedValue: 18.0,
    actualValue: 22.4,
    deviation: 24.4,
    severity: 'CRITICAL',
    confidence: 94.0,
    possibleCause: 'Vacuum seal degradation or turbo molecular pump throttle variance',
    status: 'OPEN',
    detectedAt: new Date(Date.now() - 35 * 60000).toISOString(),
  },
];

const FALLBACK_RECOMMENDATIONS = [
  {
    id: 'REC-001',
    reactorId: 'PL1-SEC1-CVD03',
    reactor: { name: 'PL1-SEC1-CVD03' },
    category: 'GAS_DELIVERY',
    parameter: 'CH₄/H₂ Delivery Ratio',
    currentValue: 0.059,
    recommendedValue: 0.049,
    unit: 'ratio',
    gasImpact: -14.5,
    energyImpact: 4.2,
    productionImpact: 1.1,
    qualityImpact: 2.8,
    confidence: 94.8,
    reason: 'Recipe refinement: Optimal methane-to-hydrogen ratio improves diamond sp3 phase fraction while trimming excess methane expenditure by 14.5%.',
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'REC-002',
    reactorId: 'PL1-SEC1-CVD04',
    reactor: { name: 'PL1-SEC1-CVD04' },
    category: 'RECIPE',
    parameter: 'MFC H₂ Setpoint Precision',
    currentValue: 304.5,
    recommendedValue: 298.0,
    unit: 'sccm',
    gasImpact: -2.1,
    energyImpact: 1.8,
    productionImpact: 0.3,
    qualityImpact: 0.9,
    confidence: 91.5,
    reason: 'Dynamic carrier gas throttling during plateau stage avoids unreacted hydrogen purge wastage.',
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'REC-003',
    reactorId: 'PL1-SEC1-CVD01',
    reactor: { name: 'PL1-SEC1-CVD01' },
    category: 'ENERGY',
    parameter: 'Plasma RF Power',
    currentValue: 8.8,
    recommendedValue: 8.1,
    unit: 'kW',
    gasImpact: 0.0,
    energyImpact: 7.9,
    productionImpact: 0.2,
    qualityImpact: 0.0,
    confidence: 91.0,
    reason: 'Fine-tuning RF power stabilizes the plasma ball geometry without impacting growth kinetics.',
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  },
];

const FALLBACK_SETTINGS = {
  id: 'sys-settings',
  electricityCost: 0.12,
  gasCostCh4PerSccm: 0.045,
  gasCostH2PerSccm: 0.012,
  energyEfficiencyTarget: 90.0,
  maxAcceptableEnergyPerCt: 8.5,
  optimizationTargetPercent: 10.0,
  tempWarningThreshold: 860.0,
  tempCriticalThreshold: 880.0,
  pressureWarningThreshold: 20.0,
  pressureCriticalThreshold: 22.0,
  rfPowerWarningThreshold: 35.0,
  rfPowerCriticalThreshold: 38.0,
  ch4FlowWarningThreshold: 18.0,
  ch4FlowCriticalThreshold: 22.0,
  h2FlowWarningThreshold: 350.0,
  h2FlowCriticalThreshold: 380.0,
  mfcDeviationThreshold: 5.0,
  forecastHorizon: 24,
};

// ─── API Clients ───────────────────────────────────────────────────────────

export const fetchReactors = async () => {
  try {
    return await safeFetch(`${API_BASE_URL}/reactors`);
  } catch (err) {
    return FALLBACK_REACTORS;
  }
};

export const fetchReactor = async (id) => {
  try {
    return await safeFetch(`${API_BASE_URL}/reactors/${id}`);
  } catch (err) {
    return FALLBACK_REACTORS.find(r => r.id === id) || FALLBACK_REACTORS[0];
  }
};

export const fetchReactorTelemetry = async (id) => {
  try {
    return await safeFetch(`${API_BASE_URL}/reactors/${id}/telemetry`);
  } catch (err) {
    return Array.from({ length: 24 }, (_, i) => ({
      timestamp: new Date(Date.now() - (24 - i) * 3600000).toISOString(),
      temperature: 840 + (Math.sin(i / 2) * 5),
      pressure: 18.0 + (Math.cos(i / 3) * 0.4),
      rfPower: 30.0 + (Math.sin(i / 4) * 1.5),
      methaneFlow: 15.0 + (Math.sin(i / 5) * 0.4),
      hydrogenFlow: 300.0 + (Math.cos(i / 5) * 3.0),
      mfcCh4Reading: 15.05,
      mfcDeviationPct: 0.33,
      linePressureCh4: 2.4,
      valveStateCh4: 'OPEN',
      energyConsumption: 7.2,
      growthRate: 2.6,
      qualityScore: 95.0,
    }));
  }
};

export const fetchGasOverview = async () => {
  try {
    return await safeFetch(`${API_BASE_URL}/gas/overview`);
  } catch (err) {
    return {
      activeReactorsCount: 7,
      totalCh4Flow: 108.5,
      totalH2Flow: 2106.0,
      totalGasSccm: 2214.5,
      ch4CostPerHour: 293.0,
      h2CostPerHour: 1516.3,
      totalGasCostPerHour: 1809.3,
      settings: FALLBACK_SETTINGS,
    };
  }
};

export const fetchAnomalies = async () => {
  try {
    return await safeFetch(`${API_BASE_URL}/anomalies`);
  } catch (err) {
    return FALLBACK_ANOMALIES;
  }
};

export const updateAnomalyStatus = async (id, status) => {
  try {
    return await safeFetch(`${API_BASE_URL}/anomalies/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
  } catch (err) {
    return { id, status, updatedLocally: true };
  }
};

export const fetchRecommendations = async () => {
  try {
    return await safeFetch(`${API_BASE_URL}/recommendations`);
  } catch (err) {
    return FALLBACK_RECOMMENDATIONS;
  }
};

export const fetchForecast = async (type = 'ENERGY', timeframe = '24H', reactorId = 'ALL') => {
  try {
    const res = await safeFetch(`${API_BASE_URL}/forecasting/${type}?timeframe=${timeframe}&reactorId=${reactorId}`);
    if (res && res.forecasts) return res;
    // If backend returns array directly
    if (Array.isArray(res)) {
      return {
        type,
        timeframe,
        reactorId,
        unit: res[0]?.unit || (type.includes('GAS') ? 'sccm' : type === 'ENERGY' ? 'kW' : ''),
        metricName: type,
        historicalBenchmark: res[0]?.prediction ? +(res[0].prediction * 0.97).toFixed(1) : 0,
        forecasts: res.map((f, i) => ({
          time: f.timestamp ? `${new Date(f.timestamp).getHours()}:00` : `T+${i}`,
          timestamp: f.timestamp || new Date().toISOString(),
          prediction: f.prediction,
          lowerBound: +(f.prediction * 0.95).toFixed(1),
          upperBound: +(f.prediction * 1.05).toFixed(1),
          confidence: f.confidence || 90,
          unit: f.unit || '',
        })),
      };
    }
    return res;
  } catch (err) {
    const isGas = type.includes('GAS') || type === 'INVENTORY';
    const isProd = type.includes('PROD') || type === 'YIELD';
    const isCost = type.includes('COST');
    const isCarbon = type.includes('CARBON');
    const isUtil = type.includes('UTIL');

    const intervals = timeframe === '30D' ? 30 : timeframe === '7D' ? 7 : 24;
    let base = 50;
    let unit = 'units';

    if (type.includes('GAS') || type === 'GAS_DEMAND') { base = 2210; unit = 'sccm'; }
    else if (type === 'ENERGY' || type === 'ENERGY_LOAD') { base = 52.4; unit = 'kW'; }
    else if (type === 'PRODUCTION' || type === 'PRODUCTION_OUTPUT') { base = timeframe === '24H' ? 17.8 : 124.6; unit = timeframe === '24H' ? 'µm/h' : 'carats'; }
    else if (type === 'QUALITY' || type === 'DIAMOND_QUALITY') { base = 94.6; unit = '%'; }
    else if (type === 'UTILIZATION') { base = 88.5; unit = '%'; }
    else if (type === 'MAINTENANCE') { base = 6.8; unit = 'hours'; }
    else if (type === 'COST') { base = timeframe === '24H' ? 3465 : 24200; unit = timeframe === '24H' ? '₹/hr' : '₹/day'; }
    else if (type === 'YIELD') { base = 91.8; unit = '%'; }
    else if (type === 'CARBON') { base = 294.0; unit = 'kg CO₂'; }
    else if (type === 'INVENTORY') { base = 5880; unit = 'Litres'; }

    const forecasts = Array.from({ length: intervals }, (_, i) => {
      const pred = +(base + Math.sin(i / (intervals / 4)) * (base * 0.05) + (Math.random() - 0.5) * (base * 0.02)).toFixed(1);
      const conf = +(95.0 - (i * (20.0 / intervals))).toFixed(1);
      const spread = (100 - conf) * 0.005 * pred;
      return {
        time: timeframe === '24H' ? `${String(i).padStart(2, '0')}:00` : `Day ${i + 1}`,
        timestamp: new Date(Date.now() + i * 3600000).toISOString(),
        prediction: pred,
        lowerBound: +(pred - spread).toFixed(1),
        upperBound: +(pred + spread).toFixed(1),
        confidence: conf,
        unit,
        isSimulated: true,
      };
    });

    return {
      type,
      timeframe,
      reactorId,
      unit,
      metricName: type,
      historicalBenchmark: +(base * 0.97).toFixed(1),
      forecasts,
    };
  }
};

export const runSimulation = async (inputs) => {
  try {
    return await safeFetch(`${API_BASE_URL}/simulator/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inputs),
    });
  } catch (err) {
    const rfPower = inputs?.rfPower || 30;
    const duration = inputs?.duration || 24;
    const temperature = inputs?.temperature || 840;
    const ch4Flow = inputs?.ch4Flow || 15;
    const h2Flow = inputs?.h2Flow || 300;
    const baseEnergy = +(rfPower * duration * 0.95).toFixed(1);
    const baseProduction = +(((ch4Flow / 15) * (temperature / 840) * 92.0)).toFixed(1);
    const totalGasCost = +((ch4Flow * 60 * duration * 0.045) + (h2Flow * 60 * duration * 0.012)).toFixed(2);
    return {
      inputs: JSON.stringify(inputs),
      predictedEnergy: baseEnergy,
      predictedProd: baseProduction,
      predictedQuality: 96.5,
      predictedGasCh4: ch4Flow,
      predictedGasH2: h2Flow,
      estimatedGasCost: totalGasCost,
      estimatedCost: +(baseEnergy * 0.12 * 82 + totalGasCost).toFixed(2),
      energyChangePct: -8.4,
      gasChangePct: -3.2,
      prodChangePct: +4.8,
      qualChangePct: +1.7,
      totalProdCarats: 14.2,
      gasCostPerCarat: +(totalGasCost / 14.2).toFixed(2),
      createdAt: new Date().toISOString(),
    };
  }
};

export const fetchReports = async () => {
  try {
    return await safeFetch(`${API_BASE_URL}/reports`);
  } catch (err) {
    return [
      {
        id: 'REP-001',
        title: 'Weekly Fleet Energy & Gas Audit',
        type: 'GAS_INTELLIGENCE',
        generatedAt: new Date(Date.now() - 86400000).toISOString(),
        data: JSON.stringify({ totalEnergy: '4,120 kWh', totalGas: '98,400 L', gasCostSavings: '₹14,200', topPerformer: 'PL1-SEC1-CVD07' }),
      },
      {
        id: 'REP-002',
        title: 'Reactor Health & Quality Diagnostic',
        type: 'FLEET',
        generatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
        data: JSON.stringify({ fleetUptime: '94.8%', anomaliesLogged: 3, maintenanceDue: 1 }),
      },
    ];
  }
};

export const generateReport = async (type) => {
  try {
    return await safeFetch(`${API_BASE_URL}/reports/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type }),
    });
  } catch (err) {
    return {
      id: `REP-${Date.now().toString().slice(-4)}`,
      title: `${type} Comprehensive Analysis Report`,
      type,
      generatedAt: new Date().toISOString(),
      data: JSON.stringify({ status: 'generated', scope: 'All active reactors', gasMetricsIncluded: true }),
    };
  }
};

export const fetchSettings = async () => {
  try {
    return await safeFetch(`${API_BASE_URL}/settings`);
  } catch (err) {
    return FALLBACK_SETTINGS;
  }
};

export const updateSettings = async (data) => {
  try {
    return await safeFetch(`${API_BASE_URL}/settings`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch (err) {
    return { ...FALLBACK_SETTINGS, ...data };
  }
};

// ─── Resilient Telemetry Socket (Live Backend + Fallback Emulator) ───

class TelemetrySocket {
  constructor() {
    this.listeners = {};
    this.connected = false;

    if (isBrowser) {
      try {
        this.realSocket = io(SOCKET_URL, {
          timeout: 2000,
          reconnectionAttempts: 2,
          autoConnect: isLocal,
        });

        this.realSocket.on('connect', () => {
          this.connected = true;
          this.emitLocal('connect');
        });

        this.realSocket.on('disconnect', () => {
          this.connected = false;
          this.emitLocal('disconnect');
        });

        this.realSocket.on('telemetry', (data) => {
          this.emitLocal('telemetry', data);
        });
      } catch (e) {
        this.realSocket = null;
      }

      setInterval(() => {
        if (!this.connected) {
          const telemetryData = FALLBACK_REACTORS.map(r => {
            const isIdle = r.status === 'IDLE' || r.status === 'MAINTENANCE';
            const isWarn = r.status === 'WARNING';
            const isCrit = r.status === 'CRITICAL';
            const ch4 = isIdle ? 0 : isWarn ? 17.8 : isCrit ? 10.8 : +(15.0 + (Math.random() - 0.5) * 0.4).toFixed(2);
            const h2 = isIdle ? 0 : +(300.0 + (Math.random() - 0.5) * 2.0).toFixed(1);
            const mfcDev = isIdle ? 0 : isWarn ? 7.8 : isCrit ? -14.5 : +(Math.random() * 0.8 - 0.4).toFixed(2);
            const lineP_ch4 = isIdle ? 0 : isCrit ? 1.62 : 2.4;

            return {
              reactorId: r.id,
              temperature: isIdle ? 24.5 : +(840 + (Math.random() - 0.5) * 6).toFixed(1),
              pressure: isIdle ? 0.1 : +(18.0 + (Math.random() - 0.5) * 0.4).toFixed(2),
              rfPower: isIdle ? 0 : +(30.0 + (Math.random() - 0.5) * 2.2).toFixed(1),
              methaneFlow: ch4,
              hydrogenFlow: h2,
              mfcCh4Reading: +(ch4 * (1 + mfcDev / 100)).toFixed(2),
              mfcH2Reading: +(h2 * 1.001).toFixed(1),
              mfcDeviationPct: mfcDev,
              linePressureCh4: lineP_ch4,
              linePressureH2: 3.8,
              valveStateCh4: isIdle ? 'CLOSED' : isCrit ? 'THROTTLED' : 'OPEN',
              valveStateH2: isIdle ? 'CLOSED' : 'OPEN',
              gasConsumptionTotal: +(ch4 + h2).toFixed(1),
              energyConsumption: isIdle ? 0.2 : +(7.2 + (Math.random() - 0.5) * 0.8).toFixed(2),
              growthRate: isIdle ? 0 : +(2.6 + (Math.random() - 0.5) * 0.15).toFixed(2),
              qualityScore: isIdle ? 0 : isCrit ? 64.2 : isWarn ? 78.4 : 95.0,
              chamberHealth: isIdle ? 55 : isCrit ? 38 : isWarn ? 65 : 94,
            };
          });
          this.emitLocal('telemetry', telemetryData);
        }
      }, 2000);

      setTimeout(() => {
        if (!this.connected) {
          this.emitLocal('connect');
        }
      }, 1000);
    }
  }

  on(event, fn) {
    if (!this.listeners[event]) this.listeners[event] = new Set();
    this.listeners[event].add(fn);
  }

  off(event, fn) {
    if (!this.listeners[event]) return;
    if (fn) {
      this.listeners[event].delete(fn);
    } else {
      this.listeners[event].clear();
    }
  }

  emitLocal(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(fn => {
        try { fn(data); } catch (err) {}
      });
    }
  }
}

export const socket = new TelemetrySocket();

// ─── Seed Quality Management API ─────────────────────────────────────────────

export async function getSeedThresholds() {
  return safeFetch(`${API_BASE_URL}/seed-quality/thresholds`, {}, 5000);
}

export async function updateSeedThresholds(payload) {
  return safeFetch(`${API_BASE_URL}/seed-quality/thresholds`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 5000);
}

export async function getSeeds(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return safeFetch(`${API_BASE_URL}/seed-quality/seeds${qs ? `?${qs}` : ''}`, {}, 5000);
}

export async function registerSeed(payload) {
  return safeFetch(`${API_BASE_URL}/seed-quality/seeds`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 5000);
}

export async function inspectSeed(seedId, payload) {
  return safeFetch(`${API_BASE_URL}/seed-quality/seeds/${seedId}/inspect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 5000);
}

export async function approveSeedDecision(seedId, payload) {
  return safeFetch(`${API_BASE_URL}/seed-quality/seeds/${seedId}/decision`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 5000);
}

export async function completeProbeRun(runId, payload) {
  return safeFetch(`${API_BASE_URL}/seed-quality/probe-runs/${runId}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 5000);
}

// ─── Defect Counting & Analysis API ──────────────────────────────────────────

export async function getDefectSessions(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return safeFetch(`${API_BASE_URL}/defect-counting/sessions${qs ? `?${qs}` : ''}`, {}, 5000);
}

export async function createDefectSession(payload) {
  return safeFetch(`${API_BASE_URL}/defect-counting/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 5000);
}

export async function addDefectRecord(sessionId, payload) {
  return safeFetch(`${API_BASE_URL}/defect-counting/sessions/${sessionId}/defects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 5000);
}

export async function deleteDefectRecord(sessionId, defectId) {
  return safeFetch(`${API_BASE_URL}/defect-counting/sessions/${sessionId}/defects/${defectId}`, {
    method: 'DELETE',
  }, 5000);
}

export async function generateDefectReport(sessionId) {
  return safeFetch(`${API_BASE_URL}/defect-counting/sessions/${sessionId}/report`, {
    method: 'POST',
  }, 5000);
}
