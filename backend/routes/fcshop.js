const express = require('express');
const router = express.Router();
const fcshop = require('../controllers/fcshopController');
const authenticateToken = require('../middleware/authenticateToken');

router.post('/create-product', authenticateToken, fcshop.createProduct);
router.get('/products-with-stock', fcshop.getProductsWithStock);
router.put('/update-stock', fcshop.updateProductStock);


module.exports = router;
