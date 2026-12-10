const mongoose = require('mongoose')
const Pedido = require('../models/Pedido')
const Producto = require('../models/Producto')
const { manejarError } = require('../middlewares/errores')

const ESTADOS = ['pendiente', 'enviado', 'entregado']

// Devuelve el stock ya descontado cuando el pedido no se puede completar
const devolverStock = async (descontados) => {
  for (const { id, cantidad } of descontados) {
    await Producto.updateOne({ _id: id }, { $inc: { stock: cantidad } })
  }
}

// POST /pedidos  (cliente)  Body: { items: [{ producto: id, cantidad }] }
const crear = async (req, res) => {
  const descontados = []
  try {
    const { items } = req.body
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ mensaje: 'El carrito está vacío' })
    }

    // Agrupar por producto y validar las cantidades
    const cantidades = new Map()
    for (const item of items) {
      const id = item ? String(item.producto) : ''
      const cantidad = item ? Number(item.cantidad) : NaN
      if (!mongoose.isValidObjectId(id) || !Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ mensaje: 'Los productos del pedido no son válidos' })
      }
      cantidades.set(id, (cantidades.get(id) || 0) + cantidad)
    }

    const itemsPedido = []
    let total = 0

    for (const [id, cantidad] of cantidades) {
      // Descuenta el stock solo si alcanza (operación atómica)
      const producto = await Producto.findOneAndUpdate(
        { _id: id, stock: { $gte: cantidad } },
        { $inc: { stock: -cantidad } },
        { new: true }
      )

      if (!producto) {
        await devolverStock(descontados)
        const existente = await Producto.findById(id)
        const mensaje = existente
          ? `Stock insuficiente para "${existente.nombre}". Disponible: ${existente.stock}`
          : 'Uno de los productos del carrito ya no está disponible'
        return res.status(400).json({ mensaje })
      }

      descontados.push({ id, cantidad })

      // El nombre y el precio se toman de la base de datos, no del navegador
      itemsPedido.push({
        producto: producto._id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad
      })
      total += producto.precio * cantidad
    }

    const pedido = await Pedido.create({
      usuario: req.usuario.id,
      items: itemsPedido,
      total: Math.round(total * 100) / 100
    })

    res.status(201).json(pedido)
  } catch (error) {
    await devolverStock(descontados).catch(() => {})
    manejarError(res, error)
  }
}

// GET /pedidos/mis-pedidos  (cliente: solo sus propios pedidos)
const misPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ fecha: -1 })
    res.status(200).json(pedidos)
  } catch (error) {
    manejarError(res, error)
  }
}

// GET /pedidos  (admin: todos los pedidos)
const listar = async (req, res) => {
  try {
    const pedidos = await Pedido.find().populate('usuario', 'nombre email').sort({ fecha: -1 })
    res.status(200).json(pedidos)
  } catch (error) {
    manejarError(res, error)
  }
}

// PUT /pedidos/:id/estado  (admin)  Body: { estado }
const cambiarEstado = async (req, res) => {
  try {
    const { estado } = req.body
    if (!ESTADOS.includes(estado)) {
      return res.status(400).json({ mensaje: 'El estado debe ser pendiente, enviado o entregado' })
    }
    const pedido = await Pedido.findByIdAndUpdate(req.params.id, { estado }, { new: true })
      .populate('usuario', 'nombre email')
    if (!pedido) return res.status(404).json({ mensaje: 'Pedido no encontrado' })
    res.status(200).json(pedido)
  } catch (error) {
    manejarError(res, error)
  }
}

module.exports = { crear, misPedidos, listar, cambiarEstado }
