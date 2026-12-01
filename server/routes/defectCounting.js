const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function recalculateSessionMetrics(sessionId) {
  const session = await prisma.defectAnalysisSession.findUnique({
    where: { id: sessionId },
    include: { defects: true },
  });
  if (!session) return null;

  const totalDefects = session.defects.length;
  const sampleAreaCm2 = session.sampleAreaCm2 > 0 ? session.sampleAreaCm2 : 1.0;
  const epdPitsPerCm2 = parseFloat((totalDefects / sampleAreaCm2).toFixed(2));

  const totalDefectAreaUm2 = session.defects.reduce((sum, d) => sum + (d.areaUm2 || 0), 0);
  const totalDefectAreaMm2 = parseFloat((totalDefectAreaUm2 / 1_000_000).toFixed(6));
  const sampleAreaMm2 = sampleAreaCm2 * 100;
  const areaFractionPct = parseFloat(((totalDefectAreaMm2 / sampleAreaMm2) * 100).toFixed(4));

  let qualityGrade = 'A';
  if (epdPitsPerCm2 > 2000 || areaFractionPct > 2.0) {
    qualityGrade = 'REJECT';
  } else if (epdPitsPerCm2 > 1000 || areaFractionPct > 0.75) {
    qualityGrade = 'C';
  } else if (epdPitsPerCm2 > 400 || areaFractionPct > 0.25) {
    qualityGrade = 'B';
  }

  return prisma.defectAnalysisSession.update({
    where: { id: sessionId },
    data: {
      totalDefects,
      epdPitsPerCm2,
      totalDefectAreaMm2,
      areaFractionPct,
      qualityGrade,
    },
    include: { defects: { orderBy: { createdAt: 'desc' } } },
  });
}

// GET all defect analysis sessions
router.get('/sessions', async (req, res) => {
  try {
    const { batchId, reactorId, imagingMode, search } = req.query;
    const where = {};
    if (batchId && batchId !== 'ALL') where.batchId = batchId;
    if (reactorId && reactorId !== 'ALL') where.reactorId = reactorId;
    if (imagingMode && imagingMode !== 'ALL') where.imagingMode = imagingMode;
    if (search) {
      where.OR = [
        { stoneId: { contains: search } },
        { seedId: { contains: search } },
        { batchId: { contains: search } },
        { reactorId: { contains: search } },
      ];
    }

    const sessions = await prisma.defectAnalysisSession.findMany({
      where,
      include: { defects: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(sessions);
  } catch (err) {
    console.error('Error listing defect sessions:', err);
    res.status(500).json({ error: 'Failed to list defect analysis sessions' });
  }
});

// POST create a new defect analysis session
router.post('/sessions', async (req, res) => {
  try {
    const {
      stoneId,
      seedId,
      batchId,
      reactorId,
      imagingMode = 'DARK_FIELD',
      imageName,
      imageDataUrl,
      fovWidthMm = 10.0,
      fovHeightMm = 10.0,
      sampleAreaCm2 = 1.0,
      growthRateUmHr = 12.5,
      totalGrowthHours = 40.0,
      inspectorName = 'Lead Engineer',
      notes,
    } = req.body;

    if (!stoneId || !batchId || !reactorId) {
      return res.status(400).json({ error: 'stoneId, batchId, and reactorId are required' });
    }

    const session = await prisma.defectAnalysisSession.create({
      data: {
        stoneId: stoneId.trim(),
        seedId: seedId ? seedId.trim() : null,
        batchId: batchId.trim(),
        reactorId: reactorId.trim(),
        imagingMode,
        imageName: imageName || null,
        imageDataUrl: imageDataUrl || null,
        fovWidthMm: Number(fovWidthMm) || 10.0,
        fovHeightMm: Number(fovHeightMm) || 10.0,
        sampleAreaCm2: Number(sampleAreaCm2) || 1.0,
        growthRateUmHr: Number(growthRateUmHr) || 12.5,
        totalGrowthHours: Number(totalGrowthHours) || 40.0,
        inspectorName: inspectorName.trim(),
        notes: notes || null,
      },
      include: { defects: true },
    });

    res.status(201).json(session);
  } catch (err) {
    console.error('Error creating defect session:', err);
    res.status(500).json({ error: 'Failed to create defect analysis session' });
  }
});

// POST add a defect record to a session
router.post('/sessions/:id/defects', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      defectType = 'ETCH_PIT',
      sizeUm,
      areaUm2,
      posXMm,
      posYMm,
      depthUm = 0,
      severity = 'MEDIUM',
      notes,
    } = req.body;

    if (sizeUm === undefined || posXMm === undefined || posYMm === undefined) {
      return res.status(400).json({ error: 'sizeUm, posXMm, and posYMm are required' });
    }

    const session = await prisma.defectAnalysisSession.findUnique({ where: { id } });
    if (!session) return res.status(404).json({ error: 'Analysis session not found' });

    const size = Number(sizeUm);
    const computedAreaUm2 = areaUm2 !== undefined ? Number(areaUm2) : parseFloat((Math.PI * Math.pow(size / 2, 2)).toFixed(2));
    const depth = Number(depthUm) || 0;
    const growthRate = session.growthRateUmHr > 0 ? session.growthRateUmHr : 12.5;
    const estimatedFormationTimeHr = parseFloat(
      Math.max(0, session.totalGrowthHours - depth / growthRate).toFixed(2)
    );

    await prisma.defectRecord.create({
      data: {
        sessionId: id,
        defectType,
        sizeUm: size,
        areaUm2: computedAreaUm2,
        posXMm: Number(posXMm),
        posYMm: Number(posYMm),
        depthUm: depth,
        estimatedFormationTimeHr,
        severity,
        notes: notes || null,
      },
    });

    const updatedSession = await recalculateSessionMetrics(id);
    res.status(201).json(updatedSession);
  } catch (err) {
    console.error('Error adding defect record:', err);
    res.status(500).json({ error: 'Failed to add defect record' });
  }
});

// DELETE a defect record
router.delete('/sessions/:id/defects/:defectId', async (req, res) => {
  try {
    const { id, defectId } = req.params;
    await prisma.defectRecord.delete({ where: { id: defectId } });
    const updatedSession = await recalculateSessionMetrics(id);
    res.json(updatedSession);
  } catch (err) {
    console.error('Error deleting defect record:', err);
    res.status(500).json({ error: 'Failed to delete defect record' });
  }
});

// POST generate and persist quality report for a session
router.post('/sessions/:id/report', async (req, res) => {
  try {
    const { id } = req.params;
    const session = await prisma.defectAnalysisSession.findUnique({
      where: { id },
      include: { defects: true },
    });
    if (!session) return res.status(404).json({ error: 'Analysis session not found' });

    const reportPayload = {
      stoneId: session.stoneId,
      seedId: session.seedId,
      batchId: session.batchId,
      reactorId: session.reactorId,
      imagingMode: session.imagingMode,
      totalDefects: session.totalDefects,
      epdPitsPerCm2: session.epdPitsPerCm2,
      areaFractionPct: session.areaFractionPct,
      qualityGrade: session.qualityGrade,
      inspectorName: session.inspectorName,
      generatedAt: new Date().toISOString(),
    };

    const report = await prisma.report.create({
      data: {
        type: 'DEFECT_QUALITY',
        title: `Defect Quality Report — ${session.stoneId} (${session.batchId})`,
        data: JSON.stringify(reportPayload),
      },
    });

    res.status(201).json({ report, summary: reportPayload });
  } catch (err) {
    console.error('Error generating defect report:', err);
    res.status(500).json({ error: 'Failed to generate quality report' });
  }
});

module.exports = router;
