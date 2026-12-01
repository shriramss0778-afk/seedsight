const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const reports = await prisma.report.findMany({ orderBy: { generatedAt: 'desc' } });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

router.post('/generate', async (req, res) => {
  try {
    const { type } = req.body;
    
    // In a real app this would aggregate real data, here we create a realistic mockup
    const mockData = {
      energySaved: 8.5,
      productionIncrease: 2.1,
      efficiencyChange: 4.5,
      costSavings: 4500,
      summary: "Fleet optimization improved energy efficiency while maintaining target production thresholds."
    };
    
    const formattedType = type ? type.charAt(0).toUpperCase() + type.slice(1).toLowerCase() : 'Optimization';
    
    const report = await prisma.report.create({
      data: {
        type: type || 'OPTIMIZATION',
        title: `${formattedType} Report - ${new Date().toISOString().split('T')[0]}`,
        data: JSON.stringify(mockData)
      }
    });
    
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

module.exports = router;
