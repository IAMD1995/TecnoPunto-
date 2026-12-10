const express = require('express')
const controlador = require('../controllers/productoController')
const { verificarToken, verificarRol } = require('../middlewares/auth')
const upload = require('../middlewares/upload')

const router = express.Router()

// Públicas
router.get('/', controlador.listar)
router.get('/categorias', controlador.categorias)
router.get('/:id', controlador.obtener)

// Solo administrador
router.post('/', verificarToken, verificarRol('admin'), upload.single('imagen'), controlador.crear)
router.put('/:id', verificarToken, verificarRol('admin'), upload.single('imagen'), controlador.actualizar)
router.delete('/:id', verificarToken, verificarRol('admin'), controlador.eliminar)

module.exports = router
