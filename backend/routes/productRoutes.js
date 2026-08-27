const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  getCategories,
  getPriceBounds,
} = require('../controllers/productController');

// Categories route
router.get('/categories', getCategories);

// Price bounds route
router.get('/price-bounds', getPriceBounds);

// Product list route with multi-filter, search, sort, pagination
router.get('/', getProducts);

// Single product route
router.get('/:id', getProductById);

module.exports = router;
