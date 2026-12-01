const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.post('/run', async (req, res) => {
  try {
    const { temperature, pressure, rfPower, ch4Flow, h2Flow, duration } = req.body;

    const t = parseFloat(temperature) || 840.0;
    const p = parseFloat(pressure) || 18.0;
    const rf = parseFloat(rfPower) || 30.0;
    const ch4 = parseFloat(ch4Flow) || 15.0;
    const h2 = parseFloat(h2Flow) || 300.0;
    const dur = parseFloat(duration) || 24.0;

    const settings = await prisma.systemSettings.findFirst();
    const eleCostRate = settings?.electricityCost || 0.12;
    const ch4CostRate = settings?.gasCostCh4PerSccm || 0.045;
    const h2CostRate = settings?.gasCostH2PerSccm || 0.012;

    // Physical chemistry proxy calculations for CVD
    // Optimal ratio is ~0.05 (15 sccm CH4 to 300 sccm H2)
    const ch4Ratio = ch4 / (h2 || 1);
    const ratioDeltaFromOpt = Math.abs(ch4Ratio - 0.05);

    // Production rate µm/h proxy: baseline 2.5 µm/h at 840C, 30kW, 15 CH4
    const prodMultiplier = (ch4 / 15.0) * Math.pow(t / 840.0, 1.2) * (rf / 30.0);
    const predictedProdRate = parseFloat((2.5 * prodMultiplier).toFixed(2));
    const totalProdCarats = parseFloat((predictedProdRate * 0.45 * (dur / 24.0) * 4).toFixed(2));

    // Energy consumption in kWh
    const predictedEnergyKwh = parseFloat(((rf * 0.28 + (t - 800) * 0.01) * dur).toFixed(2));
    const energyCost = predictedEnergyKwh * eleCostRate * 82; // converted to INR reference

    // Gas consumption: total sccm over duration in standard litres
    // 1 sccm for 1 hr = 0.06 litres
    const ch4Litres = (ch4 * 60 * dur) / 1000;
    const h2Litres = (h2 * 60 * dur) / 1000;
    const gasCostCh4 = ch4 * 60 * dur * ch4CostRate;
    const gasCostH2 = h2 * 60 * dur * h2CostRate;
    const totalGasCost = parseFloat((gasCostCh4 + gasCostH2).toFixed(2));

    // Quality projection (diamond sp3 fraction, clarity)
    let predictedQuality = 96.0 - (ratioDeltaFromOpt * 250) - (Math.abs(t - 840) / 15);
    predictedQuality = Math.min(99.5, Math.max(60.0, parseFloat(predictedQuality.toFixed(1))));

    // Cost & changes relative to baseline (15 CH4, 300 H2, 30 kW)
    const baseGasCost = (15 * 60 * dur * ch4CostRate) + (300 * 60 * dur * h2CostRate);
    const gasChangePct = parseFloat((((totalGasCost - baseGasCost) / baseGasCost) * 100).toFixed(1));
    const baseEnergyCost = (30 * 0.28 * dur) * eleCostRate * 82;
    const energyChangePct = parseFloat((((energyCost - baseEnergyCost) / baseEnergyCost) * 100).toFixed(1));
    const prodChangePct = parseFloat((((predictedProdRate - 2.5) / 2.5) * 100).toFixed(1));
    const qualChangePct = parseFloat((((predictedQuality - 94.5) / 94.5) * 100).toFixed(1));

    const totalEstCost = parseFloat((energyCost + totalGasCost).toFixed(2));
    const gasCostPerCarat = totalProdCarats > 0 ? parseFloat((totalGasCost / totalProdCarats).toFixed(2)) : 0;
    const totalCostPerCarat = totalProdCarats > 0 ? parseFloat((totalEstCost / totalProdCarats).toFixed(2)) : 0;

    const simulationResult = await prisma.simulation.create({
      data: {
        inputs: JSON.stringify(req.body),
        predictedEnergy: predictedEnergyKwh,
        predictedProd: predictedProdRate,
        predictedQuality,
        predictedGasCh4: ch4,
        predictedGasH2: h2,
        estimatedGasCost: totalGasCost,
        estimatedCost: totalEstCost,
        energyChangePct,
        gasChangePct,
        prodChangePct,
        qualChangePct,
      }
    });

    res.json({
      ...simulationResult,
      totalProdCarats,
      ch4Litres: parseFloat(ch4Litres.toFixed(1)),
      h2Litres: parseFloat(h2Litres.toFixed(1)),
      gasCostCh4: parseFloat(gasCostCh4.toFixed(2)),
      gasCostH2: parseFloat(gasCostH2.toFixed(2)),
      totalGasCost,
      gasCostPerCarat,
      totalCostPerCarat,
    });
  } catch (error) {
    console.error('Simulation error:', error);
    res.status(500).json({ error: 'Simulation failed' });
  }
});

module.exports = router;
