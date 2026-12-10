const express = require('express')
const controlador = require('../controllers/pedidoController')
const { verificarToken, verificarRol } = require('../middlewares/auth')

const router = express.Router()

// Cliente
router.post('/', verificarToken, verificarRol('cliente'), controlador.crear)
router.get('/mis-pedidos', verificarToken, verificarRol('cliente'), controlador.misPedidos)

// Administrador
router.get('/', verificarToken, verificarRol('admin'), controlador.listar)
router.put('/:id/estado', verificarToken, verificarRol('admin'), controlador.cambiarEstado)

module.exports = router
