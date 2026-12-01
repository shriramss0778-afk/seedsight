const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const anomalies = await prisma.anomaly.findMany({
      include: { reactor: true },
      orderBy: { detectedAt: 'desc' }
    });
    res.json(anomalies);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch anomalies' });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const anomaly = await prisma.anomaly.update({
      where: { id: req.params.id },
      data: { status }
    });
    res.json(anomaly);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update anomaly status' });
  }
});

module.exports = router;
