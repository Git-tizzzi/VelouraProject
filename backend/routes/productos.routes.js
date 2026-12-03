const express = require('express');
const router = express.Router();


const { getProductos, crearProducto, editarProducto, eliminarProducto } = require('../controllers/productos.controller');
const { verificarToken, permitirRoles } = require('../middlewares/auth.middleware');

const soloEscritura = [verificarToken, permitirRoles('admin', 'vendedor')];

router.get('/', getProductos);
router.post('/', soloEscritura, crearProducto);
router.put('/:id', soloEscritura, editarProducto);
router.delete('/:id', soloEscritura, eliminarProducto);

module.exports = router;