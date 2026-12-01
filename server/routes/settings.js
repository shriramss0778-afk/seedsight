const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const settings = await prisma.systemSettings.findFirst();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

router.patch('/', async (req, res) => {
  try {
    const existing = await prisma.systemSettings.findFirst();
    if (!existing) {
       const created = await prisma.systemSettings.create({ data: req.body });
       return res.json(created);
    }
    const updated = await prisma.systemSettings.update({
      where: { id: existing.id },
      data: req.body
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

module.exports = router;
