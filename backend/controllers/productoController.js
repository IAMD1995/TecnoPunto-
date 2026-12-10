const fs = require('fs')
const path = require('path')
const Producto = require('../models/Producto')
const { manejarError } = require('../middlewares/errores')

// Borra del disco una foto subida desde el panel (las fotos del seed se conservan)
const borrarImagen = (ruta) => {
  if (!ruta) return
  const nombre = path.basename(ruta)
  if (!nombre.startsWith('prod-')) return
  fs.unlink(path.join(__dirname, '..', 'uploads', nombre), () => {})
}

const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// GET /productos?buscar=mouse&categoria=accesorios
const listar = async (req, res) => {
  try {
    const filtro = {}
    const buscar = String(req.query.buscar || '').trim()
    const categoria = String(req.query.categoria || '').trim().toLowerCase()

    if (buscar) filtro.nombre = { $regex: escaparRegex(buscar), $options: 'i' }
    if (categoria) filtro.categoria = categoria

    const productos = await Producto.find(filtro).sort({ fechaCreacion: -1, _id: -1 })
    res.status(200).json(productos)
  } catch (error) {
    manejarError(res, error)
  }
}

// GET /productos/categorias  (lista de categorías para el filtro del catálogo)
const categorias = async (req, res) => {
  try {
    const lista = await Producto.distinct('categoria')
    res.status(200).json(lista.sort())
  } catch (error) {
    manejarError(res, error)
  }
}

// GET /productos/:id
const obtener = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id)
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' })
    res.status(200).json(producto)
  } catch (error) {
    manejarError(res, error)
  }
}

// POST /productos  (admin, con foto)
const crear = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ mensaje: 'La foto del producto es obligatoria' })
    }
    const { nombre, descripcion, precio, categoria, stock } = req.body
    const producto = await Producto.create({
      nombre,
      descripcion,
      precio,
      categoria,
      stock,
      imagen: `uploads/${req.file.filename}`
    })
    res.status(201).json(producto)
  } catch (error) {
    if (req.file) borrarImagen(req.file.filename)
    manejarError(res, error)
  }
}

// PUT /productos/:id  (admin, la foto es opcional al editar)
const actualizar = async (req, res) => {
  try {
    const producto = await Producto.findById(req.params.id)
    if (!producto) {
      if (req.file) borrarImagen(req.file.filename)
      return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    const campos = ['nombre', 'descripcion', 'precio', 'categoria', 'stock']
    campos.forEach((campo) => {
      if (req.body[campo] !== undefined) producto[campo] = req.body[campo]
    })

    const imagenAnterior = producto.imagen
    if (req.file) producto.imagen = `uploads/${req.file.filename}`

    await producto.save()
    if (req.file) borrarImagen(imagenAnterior)

    res.status(200).json(producto)
  } catch (error) {
    if (req.file) borrarImagen(req.file.filename)
    manejarError(res, error)
  }
}

// DELETE /productos/:id  (admin)
const eliminar = async (req, res) => {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id)
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' })
    borrarImagen(producto.imagen)
    res.status(200).json({ mensaje: 'Producto eliminado' })
  } catch (error) {
    manejarError(res, error)
  }
}

module.exports = { listar, categorias, obtener, crear, actualizar, eliminar }
