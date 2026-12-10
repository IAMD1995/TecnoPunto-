require('dotenv').config()
const path = require('path')
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

const authRoutes = require('./routes/authRoutes')
const productoRoutes = require('./routes/productoRoutes')
const pedidoRoutes = require('./routes/pedidoRoutes')

const { MONGODB_URI, JWT_SECRET } = process.env
const PORT = process.env.PORT || 3000

if (!MONGODB_URI || !JWT_SECRET) {
  console.error('Faltan variables de entorno. Copia .env.example como .env y completa MONGODB_URI y JWT_SECRET.')
  process.exit(1)
}

const app = express()

app.use(cors())
app.use(express.json())

// Fotos de los productos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Rutas de la API
app.use('/auth', authRoutes)
app.use('/productos', productoRoutes)
app.use('/pedidos', pedidoRoutes)

// Frontend (HTML, CSS y JS) servido por el mismo servidor
app.use(express.static(path.join(__dirname, '..', 'frontend')))

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

// Manejo general de errores (JSON mal formado, errores de multer, etc.)
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El cuerpo de la petición no es un JSON válido' })
  }
  if (error.name === 'MulterError') {
    const mensaje = error.code === 'LIMIT_FILE_SIZE'
      ? 'La imagen no puede pesar más de 2 MB'
      : 'Error al subir la imagen'
    return res.status(400).json({ mensaje })
  }
  if (error.status === 400) {
    return res.status(400).json({ mensaje: error.message })
  }
  console.error(error)
  res.status(500).json({ mensaje: 'Error interno del servidor' })
})

const iniciar = async () => {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('Conectado a MongoDB')
    app.listen(PORT, () => {
      console.log(`Servidor listo en http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('No se pudo conectar a MongoDB:', error.message)
    process.exit(1)
  }
}

iniciar()
