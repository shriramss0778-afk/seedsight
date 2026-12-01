const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Comprehensive CVD Production Forecasting Engine
router.get('/:type', async (req, res) => {
  try {
    const rawType = req.params.type.toUpperCase();
    const timeframe = (req.query.timeframe || '24H').toUpperCase(); // 24H, 7D, 30D
    const reactorId = req.query.reactorId || 'ALL';

    const settings = await prisma.systemSettings.findFirst();
    const reactors = await prisma.reactor.findMany({ include: { config: true } });

    // Determine number of time intervals
    let intervals = 24;
    let stepMs = 3600000; // 1 hour
    let timeLabelFormat = 'hour';

    if (timeframe === '7D') {
      intervals = 7;
      stepMs = 86400000; // 1 day
      timeLabelFormat = 'day';
    } else if (timeframe === '30D') {
      intervals = 30;
      stepMs = 86400000;
      timeLabelFormat = 'day';
    }

    // Baseline calculation based on active reactors
    const activeReactorsCount = reactors.filter(r => r.status === 'RUNNING' || r.status === 'WARNING').length || 7;
    const isSingleReactor = reactorId !== 'ALL';
    const reactorMultiplier = isSingleReactor ? 1 : activeReactorsCount;

    let baseValue = 100;
    let unit = '';
    let metricName = rawType;
    let lowerBoundFactor = 0.94;
    let upperBoundFactor = 1.06;

    switch (rawType) {
      case 'GAS':
      case 'GAS_DEMAND':
      case 'GAS_TOTAL':
        baseValue = isSingleReactor ? 315.0 : 2210.0;
        unit = 'sccm';
        metricName = 'Gas Feedstock Demand';
        break;
      case 'GAS_CH4':
        baseValue = isSingleReactor ? 15.0 : 108.5;
        unit = 'sccm';
        metricName = 'Methane (CH₄) Flow';
        break;
      case 'GAS_H2':
        baseValue = isSingleReactor ? 300.0 : 2101.5;
        unit = 'sccm';
        metricName = 'Hydrogen (H₂) Flow';
        break;
      case 'ENERGY':
      case 'ENERGY_LOAD':
        baseValue = isSingleReactor ? 8.2 : 52.4;
        unit = 'kW';
        metricName = 'Electrical Power Draw';
        break;
      case 'PRODUCTION':
      case 'PRODUCTION_OUTPUT':
        baseValue = isSingleReactor ? (timeframe === '24H' ? 2.55 : 18.2) : (timeframe === '24H' ? 17.8 : 124.6);
        unit = timeframe === '24H' ? 'µm/h' : 'carats';
        metricName = 'Projected Diamond Output';
        break;
      case 'QUALITY':
      case 'DIAMOND_QUALITY':
        baseValue = 94.6;
        unit = '%';
        metricName = 'Predicted Quality Score';
        lowerBoundFactor = 0.96;
        upperBoundFactor = 1.02;
        break;
      case 'UTILIZATION':
      case 'REACTOR_UTILIZATION':
        baseValue = 88.5;
        unit = '%';
        metricName = 'Fleet Utilization Index';
        break;
      case 'MAINTENANCE':
      case 'MAINTENANCE_DOWNTIME':
        baseValue = isSingleReactor ? 1.2 : 6.8;
        unit = 'hours';
        metricName = 'Projected Maintenance Downtime';
        break;
      case 'COST':
      case 'PRODUCTION_COST':
        baseValue = isSingleReactor ? (timeframe === '24H' ? 495 : 3460) : (timeframe === '24H' ? 3465 : 24200);
        unit = timeframe === '24H' ? '₹/hr' : '₹/day';
        metricName = 'Production Cost Projection';
        break;
      case 'YIELD':
        baseValue = 91.8;
        unit = '%';
        metricName = 'Expected Material Yield';
        break;
      case 'CARBON':
      case 'CARBON_EMISSIONS':
        baseValue = isSingleReactor ? 42.0 : 294.0;
        unit = 'kg CO₂';
        metricName = 'Carbon Emissions Footprint';
        break;
      case 'INVENTORY':
      case 'FEEDSTOCK_INVENTORY':
        baseValue = isSingleReactor ? 840 : 5880;
        unit = 'Litres';
        metricName = 'Feedstock Replenishment Reserve';
        break;
      default:
        baseValue = 50.0;
        unit = 'units';
        break;
    }

    const forecasts = [];
    const now = Date.now();

    for (let i = 1; i <= intervals; i++) {
      const timestamp = new Date(now + i * stepMs);
      let label = '';

      if (timeframe === '24H') {
        const hour = timestamp.getHours();
        label = `${String(hour).padStart(2, '0')}:00`;
      } else {
        label = `Day ${i}`;
      }

      // Physics/Schedule cycle modulation
      const cyclicVariation = Math.sin(i / (intervals / 4)) * (baseValue * 0.05);
      const stochasticDrift = (Math.random() - 0.5) * (baseValue * 0.02);
      const prediction = parseFloat((baseValue + cyclicVariation + stochasticDrift).toFixed(2));

      // Confidence decay over planning horizon
      const confidence = parseFloat(Math.max(68.0, 96.5 - (i * (22.0 / intervals))).toFixed(1));

      // Confidence Interval bounds
      const spread = (100 - confidence) * 0.005 * prediction;
      const lowerBound = parseFloat(Math.max(0, prediction - spread).toFixed(2));
      const upperBound = parseFloat((prediction + spread).toFixed(2));

      forecasts.push({
        time: label,
        timestamp,
        prediction,
        lowerBound,
        upperBound,
        confidence,
        unit,
        metricName,
        isSimulated: true,
      });
    }

    // Historical comparison benchmark (preceding equivalent period)
    const historicalBenchmark = parseFloat((baseValue * 0.97).toFixed(2));

    res.json({
      type: rawType,
      timeframe,
      reactorId,
      unit,
      metricName,
      historicalBenchmark,
      forecasts,
    });
  } catch (error) {
    console.error('Forecast generation error:', error);
    res.status(500).json({ error: 'Failed to generate forecast dataset' });
  }
});

module.exports = router;
