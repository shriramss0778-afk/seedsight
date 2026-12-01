const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.getAllReactors = async (req, res) => {
  try {
    const reactors = await prisma.reactor.findMany({ include: { config: true } });
    res.json(reactors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reactors' });
  }
};

exports.getReactorById = async (req, res) => {
  try {
    const reactor = await prisma.reactor.findUnique({
      where: { id: req.params.id },
      include: { config: true, anomalies: { take: 5, orderBy: { detectedAt: 'desc' } } }
    });
    if (!reactor) return res.status(404).json({ error: 'Not found' });
    res.json(reactor);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reactor' });
  }
};

exports.getReactorTelemetry = async (req, res) => {
  try {
    const telemetry = await prisma.telemetry.findMany({
      where: { reactorId: req.params.id },
      orderBy: { timestamp: 'desc' },
      take: 100
    });
    res.json(telemetry.reverse());
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch telemetry' });
  }
};

exports.updateReactor = async (req, res) => {
  try {
    const { status, recipe } = req.body;
    const reactor = await prisma.reactor.update({
      where: { id: req.params.id },
      data: { status, recipe }
    });
    res.json(reactor);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update reactor' });
  }
};
