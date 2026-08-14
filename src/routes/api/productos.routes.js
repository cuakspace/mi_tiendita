const express = require('express');
const { getAllProducts, createProduct } = require('../../controllers/api/productos.controllers.js');
const router = express.Router();

router.get('/', getAllProducts);
router.post('/', createProduct);

module.exports = {
    productsRoutes: router
};