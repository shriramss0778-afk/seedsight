const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get all recommendations
router.get('/', async (req, res) => {
  try {
    const recommendations = await prisma.recommendation.findMany({
      include: { reactor: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
});

// Apply a validated recommendation with parameter validation & limits check
router.post('/:id/apply', async (req, res) => {
  try {
    const { operatorNotes } = req.body;
    const rec = await prisma.recommendation.findUnique({
      where: { id: req.params.id },
      include: { reactor: { include: { config: true } } }
    });

    if (!rec) return res.status(404).json({ error: 'Recommendation not found' });

    // Approved Engineering Safety Limits Validation
    const config = rec.reactor?.config || {};
    let isWithinLimits = true;
    let limitMessage = 'Operating setpoint within approved CVD engineering envelope.';

    if (rec.parameter.includes('RF Power') || rec.parameter.includes('Power')) {
      if (rec.recommendedValue < 20.0 || rec.recommendedValue > 42.0) {
        isWithinLimits = false;
        limitMessage = `Recommended RF power (${rec.recommendedValue} kW) exceeds approved limits (20.0 - 42.0 kW).`;
      }
    } else if (rec.parameter.includes('CH₄') || rec.parameter.includes('Methane')) {
      if (rec.recommendedValue < 5.0 || rec.recommendedValue > 30.0) {
        isWithinLimits = false;
        limitMessage = `Recommended CH₄ flow (${rec.recommendedValue} sccm) exceeds safety envelope (5.0 - 30.0 sccm).`;
      }
    } else if (rec.parameter.includes('H₂') || rec.parameter.includes('Hydrogen')) {
      if (rec.recommendedValue < 150.0 || rec.recommendedValue > 450.0) {
        isWithinLimits = false;
        limitMessage = `Recommended H₂ flow (${rec.recommendedValue} sccm) exceeds envelope (150 - 450 sccm).`;
      }
    } else if (rec.parameter.includes('Temperature') || rec.parameter.includes('Temp')) {
      if (rec.recommendedValue < 750.0 || rec.recommendedValue > 920.0) {
        isWithinLimits = false;
        limitMessage = `Recommended temperature (${rec.recommendedValue} °C) exceeds thermal limits (750 - 920 °C).`;
      }
    } else if (rec.parameter.includes('Pressure')) {
      if (rec.recommendedValue < 10.0 || rec.recommendedValue > 30.0) {
        isWithinLimits = false;
        limitMessage = `Recommended chamber pressure (${rec.recommendedValue} Torr) exceeds vacuum limit (10 - 30 Torr).`;
      }
    }

    if (!isWithinLimits) {
      return res.status(400).json({ error: limitMessage, validated: false });
    }

    // Update recommendation status to APPLIED
    const updated = await prisma.recommendation.update({
      where: { id: req.params.id },
      data: { status: 'APPLIED' }
    });

    res.json({
      success: true,
      recommendation: updated,
      appliedAt: new Date().toISOString(),
      validationResult: {
        passed: true,
        message: limitMessage,
        targetValue: rec.recommendedValue,
        unit: rec.unit,
        reactor: rec.reactor?.name || rec.reactorId,
      }
    });
  } catch (error) {
    console.error('Error applying recommendation:', error);
    res.status(500).json({ error: 'Failed to apply recommendation' });
  }
});

// Simulate recommendation
router.post('/:id/simulate', async (req, res) => {
  try {
    const rec = await prisma.recommendation.findUnique({ where: { id: req.params.id } });
    if (!rec) return res.status(404).json({ error: 'Recommendation not found' });
    
    const result = {
      predictedProduction: 92.4 + (rec.productionImpact || 0),
      predictedEnergy: 8.5 - (rec.energyImpact || 0),
      estimatedCostSavings: ((rec.energyImpact || 5) * 0.12 * 24).toFixed(2),
      confidence: rec.confidence || 92.0,
    };
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to simulate recommendation' });
  }
});

module.exports = router;
