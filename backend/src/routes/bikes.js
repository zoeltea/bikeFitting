const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const bikeController = require('../controllers/bikeController');

router.use(auth);

router.get('/', bikeController.getAllBikes);
router.get('/:id', bikeController.getBikeById);
router.post('/', bikeController.createBike);
router.put('/:id', bikeController.updateBike);
router.delete('/:id', bikeController.deleteBike);

module.exports = router;