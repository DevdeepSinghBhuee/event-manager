const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendorController');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

router.get('/', vendorController.getAllServices);
router.get('/:id', vendorController.getServiceById);
router.post('/', authenticateToken, authorizeRole('vendor'), vendorController.addService);
router.put('/:id', authenticateToken, authorizeRole('vendor'), vendorController.updateService);
router.delete('/:id', authenticateToken, authorizeRole('vendor'), vendorController.deleteService);

module.exports = router;