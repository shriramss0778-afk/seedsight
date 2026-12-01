const express = require('express');
const router = express.Router();
const reactorController = require('../controllers/reactorController');

router.get('/', reactorController.getAllReactors);
router.get('/:id', reactorController.getReactorById);
router.get('/:id/telemetry', reactorController.getReactorTelemetry);
router.patch('/:id', reactorController.updateReactor);

module.exports = router;
