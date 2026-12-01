const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with Diverse CVD AI Recommendations & Fleet Data...');
  
  // Clean existing tables in correct order
  await prisma.telemetry.deleteMany({});
  await prisma.anomaly.deleteMany({});
  await prisma.recommendation.deleteMany({});
  await prisma.forecast.deleteMany({});
  await prisma.simulation.deleteMany({});
  await prisma.report.deleteMany({});
  await prisma.reactorConfig.deleteMany({});
  await prisma.reactor.deleteMany({});
  await prisma.systemSettings.deleteMany({});

  // Seed SystemSettings
  await prisma.systemSettings.create({
    data: {
      electricityCost: 0.12,
      gasCostCh4PerSccm: 0.045,
      gasCostH2PerSccm: 0.012,
      energyEfficiencyTarget: 90.0,
      maxAcceptableEnergyPerCt: 8.5,
      optimizationTargetPercent: 10.0,
      tempWarningThreshold: 860.0,
      tempCriticalThreshold: 880.0,
      pressureWarningThreshold: 20.0,
      pressureCriticalThreshold: 22.0,
      rfPowerWarningThreshold: 35.0,
      rfPowerCriticalThreshold: 38.0,
      ch4FlowWarningThreshold: 18.0,
      ch4FlowCriticalThreshold: 22.0,
      h2FlowWarningThreshold: 350.0,
      h2FlowCriticalThreshold: 380.0,
      mfcDeviationThreshold: 5.0,
      forecastHorizon: 24,
    }
  });

  const reactorNames = [
    'PL1-SEC1-CVD01',
    'PL1-SEC1-CVD02',
    'PL1-SEC1-CVD03',
    'PL1-SEC1-CVD04',
    'PL1-SEC1-CVD05',
    'PL1-SEC1-CVD06',
    'PL1-SEC1-CVD07',
    'PL1-SEC1-CVD08',
    'PL1-SEC1-CVD09',
    'PL1-SEC1-CVD10',
  ];
  const statuses = ['RUNNING', 'RUNNING', 'WARNING', 'RUNNING', 'MAINTENANCE', 'CRITICAL', 'RUNNING', 'RUNNING', 'RUNNING', 'IDLE'];
  const reactorEntities = [];

  for (let i = 0; i < 10; i++) {
    const isSpecialWarning = i === 2; // CVD03 has MFC drift
    const isSpecialCritical = i === 5; // CVD06 has Gas leak / line pressure drop

    const reactor = await prisma.reactor.create({
      data: {
        name: reactorNames[i],
        status: statuses[i],
        model: i < 5 ? 'Quantum CVD-9000' : 'Quantum CVD-8500',
        location: 'Facility A, Sector ' + (i % 2 === 0 ? '1' : '2'),
        recipe: i % 2 === 0 ? 'Diamond_LGD_Standard_v3' : 'Diamond_LGD_HighGrowth_v2',
        installedAt: new Date(Date.now() - (100 - i * 5) * 86400000 * 3),
        lastMaintenance: new Date(Date.now() - (30 - i * 2) * 86400000),
        config: {
          create: {
            minTemp: 820.0,
            maxTemp: 860.0,
            minPress: 16.0,
            maxPress: 20.0,
            minPower: 28.0,
            maxPower: 34.0,
            targetCh4Flow: 15.0,
            targetH2Flow: 300.0,
            targetCh4H2Ratio: 0.05,
            mfcCh4Calibration: isSpecialWarning ? 1.08 : 1.0,
            mfcH2Calibration: 1.0,
            targetProd: 2.8,
          }
        }
      }
    });

    reactorEntities.push(reactor);

    // Seed Telemetry for past 24 hours
    for (let h = 24; h >= 0; h--) {
      let ch4 = 14.8 + Math.random() * 0.6;
      let h2 = 298.0 + Math.random() * 6.0;
      let mfcDev = (Math.random() * 1.5 - 0.7);
      let lineP_ch4 = 2.4 + (Math.random() * 0.1 - 0.05);
      let lineP_h2 = 3.8 + (Math.random() * 0.1 - 0.05);
      let vStateCh4 = 'OPEN';
      let vStateH2 = 'OPEN';

      if (isSpecialWarning) {
        ch4 = 17.6 + Math.random() * 0.8;
        mfcDev = 7.4 + Math.random() * 1.2;
      } else if (isSpecialCritical) {
        ch4 = 11.2 - (24 - h) * 0.2;
        lineP_ch4 = 1.6 - (24 - h) * 0.03;
        vStateCh4 = 'THROTTLED';
        mfcDev = -14.2;
      }

      await prisma.telemetry.create({
        data: {
          reactorId: reactor.id,
          timestamp: new Date(Date.now() - h * 3600000),
          temperature: 840 + Math.random() * 12 + (statuses[i] === 'WARNING' ? 18 : 0),
          pressure: 17.8 + Math.random() * 1.2 + (statuses[i] === 'CRITICAL' ? 3.5 : 0),
          rfPower: 30.5 + Math.random() * 3.0,
          methaneFlow: ch4,
          hydrogenFlow: h2,
          ch4SetPoint: 15.0,
          h2SetPoint: 300.0,
          mfcCh4Reading: ch4 * (1 + mfcDev / 100),
          mfcH2Reading: h2 * 1.002,
          mfcDeviationPct: mfcDev,
          linePressureCh4: lineP_ch4,
          linePressureH2: lineP_h2,
          valveStateCh4: vStateCh4,
          valveStateH2: vStateH2,
          gasConsumptionTotal: ch4 + h2,
          energyConsumption: 7.2 + Math.random() * 1.5,
          energyIntensity: 8.0 + Math.random() * 0.8,
          growthRate: 2.5 + Math.random() * 0.4,
          productionRate: 91.5 + Math.random() * 4,
          qualityScore: isSpecialWarning ? 78.4 : isSpecialCritical ? 64.2 : 94.0 + Math.random() * 4,
          chamberHealth: isSpecialCritical ? 42.0 : isSpecialWarning ? 68.0 : 96.0 - Math.random() * 3,
        }
      });
    }

    // Add Gas & Process Anomalies
    if (isSpecialWarning) {
      await prisma.anomaly.create({
        data: {
          reactorId: reactor.id,
          category: 'GAS',
          parameter: 'MFC CH₄ Flow Deviation',
          expectedValue: 15.0,
          actualValue: 17.8,
          deviation: 18.67,
          severity: 'WARNING',
          confidence: 96.4,
          possibleCause: 'Mass flow controller (MFC-CH4) zero-point calibration drift or valve seat contamination',
          status: 'OPEN',
        }
      });
    }

    if (isSpecialCritical) {
      await prisma.anomaly.create({
        data: {
          reactorId: reactor.id,
          category: 'GAS',
          parameter: 'CH₄ Supply Line Pressure Loss',
          expectedValue: 2.4,
          actualValue: 1.62,
          deviation: -32.5,
          severity: 'CRITICAL',
          confidence: 98.2,
          possibleCause: 'Potential micro-leak in manifold secondary delivery stage or failing dual-stage regulator',
          status: 'OPEN',
        }
      });
    }
  }

  // ── DIVERSE BALANCED CVD RECOMMENDATIONS (Across 8 Distinct Categories) ──
  const seedRecs = [
    {
      reactorIdx: 2, // CVD03
      category: 'ENERGY',
      parameter: 'RF Generator Output Power',
      currentValue: 11.4,
      recommendedValue: 9.2,
      unit: 'kW',
      gasImpact: 0.0,
      energyImpact: 19.3,
      productionImpact: 0.8,
      qualityImpact: 2.1,
      confidence: 95.5,
      reason: 'Plasma impedance matching analysis indicates operating 22% above optimal resonant frequency. Reducing to 9.2 kW restores efficiency and lowers thermal stress on dielectric window.',
    },
    {
      reactorIdx: 2, // CVD03
      category: 'GAS',
      parameter: 'CH₄/H₂ Stoichiometric Ratio',
      currentValue: 0.059,
      recommendedValue: 0.049,
      unit: 'ratio',
      gasImpact: 14.5,
      energyImpact: 3.2,
      productionImpact: 1.2,
      qualityImpact: 13.8,
      confidence: 96.8,
      reason: 'Re-zero MFC-CH4 calibration offset to correct hydrocarbon over-saturation. Halts sp2 graphitic carbon inclusion formation and improves clarity from SI1 to VS1.',
    },
    {
      reactorIdx: 7, // CVD08
      category: 'PRODUCTION',
      parameter: 'Off-Peak Growth Batch Activation',
      currentValue: 0.0,
      recommendedValue: 2.65,
      unit: 'µm/h',
      gasImpact: -2.0,
      energyImpact: 12.0,
      productionImpact: 28.5,
      qualityImpact: 1.0,
      confidence: 93.0,
      reason: 'Reactor is currently idle in standby. Activating an off-peak 14-hour cycle at 22:00 captures 34% lower electricity/gas tariff rates and yields +4.8 carats.',
    },
    {
      reactorIdx: 5, // CVD06
      category: 'MAINTENANCE',
      parameter: 'Secondary Manifold Seal & Valve Rebuild',
      currentValue: 1.62,
      recommendedValue: 2.40,
      unit: 'bar',
      gasImpact: 28.0,
      energyImpact: 5.0,
      productionImpact: 14.0,
      qualityImpact: 18.5,
      confidence: 98.4,
      reason: 'Pneumatic valve seal degradation is causing a 32% pressure drop in the methane feed line. Replacing fluoroelastomer seals prevents downtime loss of ₹28,000.',
    },
    {
      reactorIdx: 3, // CVD04
      category: 'QUALITY',
      parameter: 'Substrate Stage Rotation Speed',
      currentValue: 3.0,
      recommendedValue: 4.5,
      unit: 'RPM',
      gasImpact: 0.0,
      energyImpact: 0.5,
      productionImpact: 0.6,
      qualityImpact: 8.4,
      confidence: 89.2,
      reason: 'Thermal gradient imaging indicates a 14°C difference between center and perimeter seeds. Increasing rotation to 4.5 RPM equalizes boundary layer gas flow and improves growth uniformity.',
    },
    {
      reactorIdx: 0, // CVD01
      category: 'PROCESS',
      parameter: 'Chamber Operating Vacuum Pressure',
      currentValue: 19.8,
      recommendedValue: 18.0,
      unit: 'Torr',
      gasImpact: 3.5,
      energyImpact: 6.8,
      productionImpact: 1.4,
      qualityImpact: 3.2,
      confidence: 92.4,
      reason: 'Slight chamber overpressure broadens the microwave plasma ball edge, increasing secondary heat loss. Tuning butterfly throttle valve to 18.0 Torr focuses plasma density directly on diamond substrate seeds.',
    },
    {
      reactorIdx: 1, // CVD02
      category: 'COST',
      parameter: 'Carrier H₂ Flow Throttling in Plateau Phase',
      currentValue: 325.0,
      recommendedValue: 298.0,
      unit: 'sccm',
      gasImpact: 8.3,
      energyImpact: 2.1,
      productionImpact: 0.0,
      qualityImpact: 0.4,
      confidence: 94.1,
      reason: 'Excess hydrogen carrier gas during steady-state plateau venting wastes high-purity 6N gas with zero growth kinetics benefit. Throttling reduces production cost by ₹32/carat.',
    },
    {
      reactorIdx: 6, // CVD07
      category: 'SUSTAINABILITY',
      parameter: 'Substrate Pre-Heat Energy Recovery',
      currentValue: 865.0,
      recommendedValue: 838.0,
      unit: '°C',
      gasImpact: 4.0,
      energyImpact: 11.5,
      productionImpact: 0.2,
      qualityImpact: 0.0,
      confidence: 97.0,
      reason: 'Stepped temperature ramp protocol lowers unnecessary radiant thermal losses during hydrogen plasma clean phase, eliminating 24 kg CO₂ equivalent per growth cycle.',
    },
    {
      reactorIdx: 8, // CVD09
      category: 'ENERGY',
      parameter: 'Plasma Power Stepped Ramp Profile',
      currentValue: 34.0,
      recommendedValue: 31.5,
      unit: 'kW',
      gasImpact: 0.0,
      energyImpact: 7.4,
      productionImpact: 0.5,
      qualityImpact: 1.8,
      confidence: 91.8,
      reason: 'Switching from continuous linear power delivery to a 3-stage stepped microwave power envelope prevents transient power spiking while maintaining optimal diamond growth rate.',
    },
    {
      reactorIdx: 0, // CVD01
      category: 'QUALITY',
      parameter: 'Substrate Seed Edge Beveling & Spacing',
      currentValue: 1.2,
      recommendedValue: 2.0,
      unit: 'mm',
      gasImpact: 0.0,
      energyImpact: 0.0,
      productionImpact: 4.2,
      qualityImpact: 9.6,
      confidence: 88.5,
      reason: 'Increasing inter-seed radial clearance to 2.0 mm prevents localized plasma crown distortion and eliminates edge poly-crystallization defects.',
    },
  ];

  for (const r of seedRecs) {
    const reactor = reactorEntities[r.reactorIdx];
    await prisma.recommendation.create({
      data: {
        reactorId: reactor.id,
        category: r.category,
        parameter: r.parameter,
        currentValue: r.currentValue,
        recommendedValue: r.recommendedValue,
        unit: r.unit,
        gasImpact: r.gasImpact,
        energyImpact: r.energyImpact,
        productionImpact: r.productionImpact,
        qualityImpact: r.qualityImpact,
        confidence: r.confidence,
        reason: r.reason,
        status: 'PENDING',
      }
    });
  }

  // Pre-seed gas forecasts
  const horizon = 24;
  for (let h = 1; h <= horizon; h++) {
    const timestamp = new Date(Date.now() + h * 3600000);
    await prisma.forecast.create({
      data: {
        type: 'GAS_TOTAL',
        timestamp,
        prediction: parseFloat((3140 + Math.sin(h / 3) * 120 + Math.random() * 40).toFixed(1)),
        confidence: Math.max(75, 96 - h * 0.7),
      }
    });
  }

  console.log('Database seeded with complete diverse recommendations.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
