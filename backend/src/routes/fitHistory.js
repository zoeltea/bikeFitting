const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const fitHistoryController = require('../controllers/fitHistoryController');

router.use(auth);

router.get('/', fitHistoryController.getAllFitHistory);
router.post('/', fitHistoryController.saveFitResult);
router.get('/bike/:bikeId', fitHistoryController.getFitHistoryByBike);
router.get('/:id', fitHistoryController.getFitHistoryDetail);
router.delete('/:id', fitHistoryController.deleteFitResult);

module.exports = router;