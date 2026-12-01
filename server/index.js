const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// Routes
const reactorRoutes = require('./routes/reactors');
const settingsRoutes = require('./routes/settings');
const recommendationRoutes = require('./routes/recommendations');
const anomalyRoutes = require('./routes/anomalies');
const forecastingRoutes = require('./routes/forecasting');
const simulatorRoutes = require('./routes/simulator');
const reportsRoutes = require('./routes/reports');
const seedQualityRoutes = require('./routes/seedQuality');
const defectCountingRoutes = require('./routes/defectCounting');

app.use('/api/reactors', reactorRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/anomalies', anomalyRoutes);
app.use('/api/forecasting', forecastingRoutes);
app.use('/api/simulator', simulatorRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/seed-quality', seedQualityRoutes);
app.use('/api/defect-counting', defectCountingRoutes);

// Gas intelligence dedicated aggregate endpoint
app.get('/api/gas/overview', async (req, res) => {
  try {
    const reactors = await prisma.reactor.findMany({ include: { config: true } });
    const settings = await prisma.systemSettings.findFirst();

    // Latest telemetry for each reactor
    const latestTelemetries = await Promise.all(
      reactors.map(async (r) => {
        const t = await prisma.telemetry.findFirst({
          where: { reactorId: r.id },
          orderBy: { timestamp: 'desc' }
        });
        return { reactor: r, telemetry: t };
      })
    );

    const activeList = latestTelemetries.filter(item => item.reactor.status === 'RUNNING' || item.reactor.status === 'WARNING');
    const totalCh4Flow = activeList.reduce((acc, item) => acc + (item.telemetry?.methaneFlow || 15), 0);
    const totalH2Flow = activeList.reduce((acc, item) => acc + (item.telemetry?.hydrogenFlow || 300), 0);
    const totalGasSccm = totalCh4Flow + totalH2Flow;

    // Hourly cost in USD/INR (using settings rates)
    const ch4CostPerHour = totalCh4Flow * 60 * (settings?.gasCostCh4PerSccm || 0.045);
    const h2CostPerHour = totalH2Flow * 60 * (settings?.gasCostH2PerSccm || 0.012);
    const totalGasCostPerHour = ch4CostPerHour + h2CostPerHour;

    res.json({
      activeReactorsCount: activeList.length,
      totalCh4Flow: parseFloat(totalCh4Flow.toFixed(2)),
      totalH2Flow: parseFloat(totalH2Flow.toFixed(1)),
      totalGasSccm: parseFloat(totalGasSccm.toFixed(1)),
      ch4CostPerHour: parseFloat(ch4CostPerHour.toFixed(2)),
      h2CostPerHour: parseFloat(h2CostPerHour.toFixed(2)),
      totalGasCostPerHour: parseFloat(totalGasCostPerHour.toFixed(2)),
      settings: settings || {}
    });
  } catch (err) {
    console.error('Error fetching gas overview:', err);
    res.status(500).json({ error: 'Failed to compute gas overview' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Watt API is running with Gas Intelligence enabled' });
});

// Socket.io for live telemetry
const http = require('http').createServer(app);
const io = require('socket.io')(http, {
  cors: { origin: '*' }
});

io.on('connection', (socket) => {
  console.log('Client connected for telemetry');
  socket.on('disconnect', () => console.log('Client disconnected'));
});

// Live telemetry broadcast with full Gas Intelligence telemetry per reactor
setInterval(async () => {
  try {
    const reactors = await prisma.reactor.findMany({ include: { config: true } });
    const telemetryData = reactors.map(r => {
      const isRunning = r.status === 'RUNNING';
      const isWarning = r.status === 'WARNING';
      const isCritical = r.status === 'CRITICAL';
      const isIdle = r.status === 'IDLE' || r.status === 'MAINTENANCE';

      if (isIdle) {
        return {
          reactorId: r.id,
          temperature: 24.5,
          pressure: 0.1,
          rfPower: 0,
          methaneFlow: 0,
          hydrogenFlow: 0,
          ch4SetPoint: 0,
          h2SetPoint: 0,
          mfcCh4Reading: 0,
          mfcH2Reading: 0,
          mfcDeviationPct: 0,
          linePressureCh4: 0.1,
          linePressureH2: 0.2,
          valveStateCh4: 'CLOSED',
          valveStateH2: 'CLOSED',
          gasConsumptionTotal: 0,
          energyConsumption: 0.2,
          growthRate: 0,
          productionRate: 0,
          qualityScore: 0,
          chamberHealth: r.status === 'MAINTENANCE' ? 55 : 90,
        };
      }

      // Base operational flows
      let baseCh4 = 15.0 + (Math.random() * 0.4 - 0.2);
      let baseH2 = 300.0 + (Math.random() * 2.0 - 1.0);
      let mfcDev = (Math.random() * 1.0 - 0.5);
      let pCh4 = 2.4 + (Math.random() * 0.04 - 0.02);
      let pH2 = 3.8 + (Math.random() * 0.06 - 0.03);
      let vCh4 = 'OPEN';
      let vH2 = 'OPEN';

      if (isWarning) {
        // High CH4 & MFC deviation drift
        baseCh4 = 17.5 + Math.random() * 0.6;
        mfcDev = 7.8 + Math.random() * 0.8; // > 5% deviation alert condition
      } else if (isCritical) {
        // Low line pressure & leak throttle
        baseCh4 = 10.8 + Math.random() * 0.5;
        pCh4 = 1.55 + Math.random() * 0.05; // Line pressure loss
        vCh4 = 'THROTTLED';
        mfcDev = -14.5;
      }

      return {
        reactorId: r.id,
        temperature: 840 + (isWarning ? 25 : 0) + (isCritical ? 45 : 0) + (Math.random() * 4 - 2),
        pressure: 18 + (isCritical ? 4.2 : 0) + (Math.random() * 0.4 - 0.2),
        rfPower: 30 + (isWarning ? 3.5 : 0) + (Math.random() * 1.5 - 0.7),
        methaneFlow: parseFloat(baseCh4.toFixed(2)),
        hydrogenFlow: parseFloat(baseH2.toFixed(1)),
        ch4SetPoint: 15.0,
        h2SetPoint: 300.0,
        mfcCh4Reading: parseFloat((baseCh4 * (1 + mfcDev / 100)).toFixed(2)),
        mfcH2Reading: parseFloat((baseH2 * 1.001).toFixed(1)),
        mfcDeviationPct: parseFloat(mfcDev.toFixed(2)),
        linePressureCh4: parseFloat(pCh4.toFixed(2)),
        linePressureH2: parseFloat(pH2.toFixed(2)),
        valveStateCh4: vCh4,
        valveStateH2: vH2,
        gasConsumptionTotal: parseFloat((baseCh4 + baseH2).toFixed(1)),
        energyConsumption: parseFloat((7.2 + (isWarning ? 1.8 : 0) + Math.random() * 0.5).toFixed(2)),
        growthRate: parseFloat((isCritical ? 0.4 : 2.5 + Math.random() * 0.2).toFixed(2)),
        productionRate: parseFloat((isCritical ? 45 : 92 + Math.random() * 3).toFixed(1)),
        qualityScore: parseFloat((isCritical ? 62 : isWarning ? 78 : 95 + Math.random() * 2).toFixed(1)),
        chamberHealth: parseFloat((isCritical ? 38 : isWarning ? 65 : 94).toFixed(1)),
      };
    });
    io.emit('telemetry', telemetryData);
  } catch (err) {
    console.error('Telemetry broadcast loop error:', err);
  }
}, 2000);

http.listen(PORT, () => {
  console.log(`Server and WebSockets running on port ${PORT} with Gas Intelligence`);
});
