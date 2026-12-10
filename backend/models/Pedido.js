const mongoose = require('mongoose')

const itemSchema = new mongoose.Schema({
  producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
  nombre: { type: String, required: true },
  precio: { type: Number, required: true },
  cantidad: { type: Number, required: true, min: 1 }
}, { _id: false })

const pedidoSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  items: {
    type: [itemSchema],
    validate: {
      validator: (lista) => lista.length > 0,
      message: 'El pedido debe tener al menos un producto'
    }
  },
  total: {
    type: Number,
    required: true
  },
  estado: {
    type: String,
    enum: ['pendiente', 'enviado', 'entregado'],
    default: 'pendiente'
  },
  fecha: {
    type: Date,
    default: Date.now
  }
})

module.exports = mongoose.model('Pedido', pedidoSchema)
