const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function getOrCreateThresholds() {
  let config = await prisma.seedThresholdConfig.findFirst();
  if (!config) {
    config = await prisma.seedThresholdConfig.create({ data: {} });
  }
  return config;
}

function evaluateSeedQuality(metrics, thresholds) {
  const epd = metrics.inspectedAreaCm2 > 0
    ? metrics.etchPitCount / metrics.inspectedAreaCm2
    : 0;

  // Weighted scientific scoring (0 - 100)
  let score = 100;
  if (metrics.surfaceRoughnessNm > thresholds.maxSurfaceRoughnessNm) {
    score -= Math.min(25, ((metrics.surfaceRoughnessNm - thresholds.maxSurfaceRoughnessNm) / thresholds.maxSurfaceRoughnessNm) * 20);
  }
  if (metrics.scratchCount > thresholds.maxScratchCount) {
    score -= Math.min(20, (metrics.scratchCount - thresholds.maxScratchCount) * 5);
  }
  if (metrics.edgeChipUm > thresholds.maxEdgeChipUm) {
    score -= Math.min(20, ((metrics.edgeChipUm - thresholds.maxEdgeChipUm) / thresholds.maxEdgeChipUm) * 15);
  }
  if (metrics.strainBirefringence > thresholds.maxStrainBirefringence) {
    score -= Math.min(20, ((metrics.strainBirefringence - thresholds.maxStrainBirefringence) / thresholds.maxStrainBirefringence) * 15);
  }
  if (epd > thresholds.maxEpdPitsPerCm2) {
    score -= Math.min(25, ((epd - thresholds.maxEpdPitsPerCm2) / thresholds.maxEpdPitsPerCm2) * 20);
  }

  const qualityScore = Math.max(0, Math.min(100, parseFloat(score.toFixed(1))));
  let recommendedDecision = 'REJECT';
  if (qualityScore >= thresholds.minQualityScoreAccept) {
    recommendedDecision = 'ACCEPT';
  } else if (qualityScore >= thresholds.minQualityScoreProbe) {
    recommendedDecision = 'PROBE_GROWTH';
  }

  return {
    epdPitsPerCm2: parseFloat(epd.toFixed(2)),
    qualityScore,
    recommendedDecision,
  };
}

// GET configurable thresholds
router.get('/thresholds', async (req, res) => {
  try {
    const config = await getOrCreateThresholds();
    res.json(config);
  } catch (err) {
    console.error('Error fetching seed thresholds:', err);
    res.status(500).json({ error: 'Failed to fetch seed thresholds' });
  }
});

// PUT update configurable thresholds
router.put('/thresholds', async (req, res) => {
  try {
    const existing = await getOrCreateThresholds();
    const {
      maxSurfaceRoughnessNm,
      maxScratchCount,
      maxEdgeChipUm,
      maxStrainBirefringence,
      maxEpdPitsPerCm2,
      minQualityScoreAccept,
      minQualityScoreProbe,
      updatedBy,
    } = req.body;

    const updated = await prisma.seedThresholdConfig.update({
      where: { id: existing.id },
      data: {
        ...(maxSurfaceRoughnessNm !== undefined && { maxSurfaceRoughnessNm: Number(maxSurfaceRoughnessNm) }),
        ...(maxScratchCount !== undefined && { maxScratchCount: Number(maxScratchCount) }),
        ...(maxEdgeChipUm !== undefined && { maxEdgeChipUm: Number(maxEdgeChipUm) }),
        ...(maxStrainBirefringence !== undefined && { maxStrainBirefringence: Number(maxStrainBirefringence) }),
        ...(maxEpdPitsPerCm2 !== undefined && { maxEpdPitsPerCm2: Number(maxEpdPitsPerCm2) }),
        ...(minQualityScoreAccept !== undefined && { minQualityScoreAccept: Number(minQualityScoreAccept) }),
        ...(minQualityScoreProbe !== undefined && { minQualityScoreProbe: Number(minQualityScoreProbe) }),
        updatedBy: updatedBy || 'Lead Engineer',
      },
    });
    res.json(updated);
  } catch (err) {
    console.error('Error updating seed thresholds:', err);
    res.status(500).json({ error: 'Failed to update seed thresholds' });
  }
});

// GET all seeds with inspections, probe runs, and audit logs
router.get('/seeds', async (req, res) => {
  try {
    const { status, grade, search } = req.query;
    const where = {};
    if (status && status !== 'ALL') where.status = status;
    if (grade && grade !== 'ALL') where.grade = grade;
    if (search) {
      where.OR = [
        { seedCode: { contains: search } },
        { supplier: { contains: search } },
        { batchId: { contains: search } },
        { reactorId: { contains: search } },
      ];
    }

    const seeds = await prisma.seed.findMany({
      where,
      include: {
        inspections: { orderBy: { inspectedAt: 'desc' } },
        probeRuns: { orderBy: { startedAt: 'desc' } },
        auditLogs: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(seeds);
  } catch (err) {
    console.error('Error listing seeds:', err);
    res.status(500).json({ error: 'Failed to list seeds' });
  }
});

// POST register a new seed
router.post('/seeds', async (req, res) => {
  try {
    const { seedCode, supplier, dimensionsMm, thicknessMm, orientation, grade, reactorId, batchId, notes, actor } = req.body;
    if (!seedCode || !supplier) {
      return res.status(400).json({ error: 'seedCode and supplier are required' });
    }

    const existing = await prisma.seed.findUnique({ where: { seedCode } });
    if (existing) {
      return res.status(409).json({ error: `Seed ID "${seedCode}" already exists` });
    }

    const seed = await prisma.seed.create({
      data: {
        seedCode: seedCode.trim(),
        supplier: supplier.trim(),
        dimensionsMm: dimensionsMm || '10x10',
        thicknessMm: thicknessMm ? Number(thicknessMm) : 0.5,
        orientation: orientation || '(100)',
        grade: grade || 'TYPE_IIa',
        status: 'REGISTERED',
        reactorId: reactorId || null,
        batchId: batchId || null,
        notes: notes || null,
        auditLogs: {
          create: {
            action: 'REGISTERED',
            actor: actor || 'Lead Engineer',
            details: `Seed ${seedCode} registered from ${supplier} (${dimensionsMm || '10x10'} mm, ${orientation || '(100)'})`,
          },
        },
      },
      include: {
        inspections: true,
        probeRuns: true,
        auditLogs: true,
      },
    });
    res.status(201).json(seed);
  } catch (err) {
    console.error('Error registering seed:', err);
    res.status(500).json({ error: 'Failed to register seed' });
  }
});

// POST record pre-growth or post-probe inspection
router.post('/seeds/:id/inspect', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      inspectionType = 'PRE_GROWTH',
      surfaceRoughnessNm,
      scratchCount,
      edgeChipUm,
      strainBirefringence,
      strainPattern = 'UNIFORM',
      etchPitCount,
      inspectedAreaCm2 = 1.0,
      notes,
      actor = 'Lead Engineer',
    } = req.body;

    if (
      surfaceRoughnessNm === undefined ||
      scratchCount === undefined ||
      edgeChipUm === undefined ||
      strainBirefringence === undefined ||
      etchPitCount === undefined
    ) {
      return res.status(400).json({ error: 'All inspection measurements are required' });
    }

    const seed = await prisma.seed.findUnique({ where: { id } });
    if (!seed) return res.status(404).json({ error: 'Seed not found' });

    const thresholds = await getOrCreateThresholds();
    const metrics = {
      surfaceRoughnessNm: Number(surfaceRoughnessNm),
      scratchCount: Number(scratchCount),
      edgeChipUm: Number(edgeChipUm),
      strainBirefringence: Number(strainBirefringence),
      etchPitCount: Number(etchPitCount),
      inspectedAreaCm2: Number(inspectedAreaCm2) || 1.0,
    };

    const evaluation = evaluateSeedQuality(metrics, thresholds);

    const inspection = await prisma.seedInspection.create({
      data: {
        seedId: id,
        inspectionType,
        surfaceRoughnessNm: metrics.surfaceRoughnessNm,
        scratchCount: metrics.scratchCount,
        edgeChipUm: metrics.edgeChipUm,
        strainBirefringence: metrics.strainBirefringence,
        strainPattern,
        etchPitCount: metrics.etchPitCount,
        inspectedAreaCm2: metrics.inspectedAreaCm2,
        epdPitsPerCm2: evaluation.epdPitsPerCm2,
        qualityScore: evaluation.qualityScore,
        recommendedDecision: evaluation.recommendedDecision,
        notes: notes || null,
      },
    });

    await prisma.seed.update({
      where: { id },
      data: {
        status: 'INSPECTED',
        auditLogs: {
          create: {
            action: `${inspectionType}_INSPECTION`,
            actor,
            details: `Score: ${evaluation.qualityScore}/100, EPD: ${evaluation.epdPitsPerCm2} pits/cm², Recommended: ${evaluation.recommendedDecision}`,
          },
        },
      },
    });

    const updatedSeed = await prisma.seed.findUnique({
      where: { id },
      include: {
        inspections: { orderBy: { inspectedAt: 'desc' } },
        probeRuns: { orderBy: { startedAt: 'desc' } },
        auditLogs: { orderBy: { createdAt: 'desc' } },
      },
    });

    res.status(201).json({ inspection, seed: updatedSeed });
  } catch (err) {
    console.error('Error recording seed inspection:', err);
    res.status(500).json({ error: 'Failed to record seed inspection' });
  }
});

// POST engineer approval decision (ACCEPT, PROBE_GROWTH, REJECT)
router.post('/seeds/:id/decision', async (req, res) => {
  try {
    const { id } = req.params;
    const { decision, approvedBy, reactorId, batchId, targetThicknessUm, growthRateUmHr, notes } = req.body;

    if (!['ACCEPT', 'PROBE_GROWTH', 'REJECT'].includes(decision)) {
      return res.status(400).json({ error: 'Invalid decision. Must be ACCEPT, PROBE_GROWTH, or REJECT' });
    }
    if (!approvedBy || !approvedBy.trim()) {
      return res.status(400).json({ error: 'Engineer approval (approvedBy) is required' });
    }

    const seed = await prisma.seed.findUnique({ where: { id } });
    if (!seed) return res.status(404).json({ error: 'Seed not found' });

    const statusMap = {
      ACCEPT: 'ACCEPTED',
      PROBE_GROWTH: 'PROBE_GROWTH',
      REJECT: 'REJECTED',
    };

    const updateData = {
      status: statusMap[decision],
      decision,
      approvedBy: approvedBy.trim(),
      approvedAt: new Date(),
      ...(reactorId && { reactorId }),
      ...(batchId && { batchId }),
      auditLogs: {
        create: {
          action: `DECISION_${decision}`,
          actor: approvedBy.trim(),
          details: `Engineer approved ${decision}${reactorId ? ` on ${reactorId}` : ''}${batchId ? ` (Batch ${batchId})` : ''}${notes ? ` — ${notes}` : ''}`,
        },
      },
    };

    if (decision === 'PROBE_GROWTH') {
      updateData.probeRuns = {
        create: {
          reactorId: reactorId || seed.reactorId || 'PL1-SEC1-CVD01',
          batchId: batchId || seed.batchId || `PROBE-${Date.now().toString().slice(-4)}`,
          targetThicknessUm: targetThicknessUm ? Number(targetThicknessUm) : 150.0,
          growthRateUmHr: growthRateUmHr ? Number(growthRateUmHr) : 12.5,
          durationHours: 12.0,
          status: 'IN_PROGRESS',
          notes: notes || null,
        },
      };
    }

    const updatedSeed = await prisma.seed.update({
      where: { id },
      data: updateData,
      include: {
        inspections: { orderBy: { inspectedAt: 'desc' } },
        probeRuns: { orderBy: { startedAt: 'desc' } },
        auditLogs: { orderBy: { createdAt: 'desc' } },
      },
    });

    res.json(updatedSeed);
  } catch (err) {
    console.error('Error approving seed decision:', err);
    res.status(500).json({ error: 'Failed to approve seed decision' });
  }
});

// POST complete a probe growth run
router.post('/probe-runs/:runId/complete', async (req, res) => {
  try {
    const { runId } = req.params;
    const { actualThicknessUm, postProbeResult, actor = 'Lead Engineer', notes } = req.body;

    if (!['PASS', 'FAIL'].includes(postProbeResult)) {
      return res.status(400).json({ error: 'postProbeResult must be PASS or FAIL' });
    }

    const run = await prisma.probeGrowthRun.update({
      where: { id: runId },
      data: {
        actualThicknessUm: actualThicknessUm ? Number(actualThicknessUm) : null,
        postProbeResult,
        status: postProbeResult === 'PASS' ? 'COMPLETED' : 'FAILED',
        completedAt: new Date(),
        notes: notes || null,
      },
    });

    await prisma.seedAuditLog.create({
      data: {
        seedId: run.seedId,
        action: `PROBE_RUN_${postProbeResult}`,
        actor,
        details: `Probe growth ${postProbeResult} in ${run.reactorId} (Batch ${run.batchId}). Actual thickness: ${actualThicknessUm || 'N/A'} µm.`,
      },
    });

    const updatedSeed = await prisma.seed.findUnique({
      where: { id: run.seedId },
      include: {
        inspections: { orderBy: { inspectedAt: 'desc' } },
        probeRuns: { orderBy: { startedAt: 'desc' } },
        auditLogs: { orderBy: { createdAt: 'desc' } },
      },
    });

    res.json(updatedSeed);
  } catch (err) {
    console.error('Error completing probe run:', err);
    res.status(500).json({ error: 'Failed to complete probe run' });
  }
});

module.exports = router;
