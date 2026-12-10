// Convierte los errores de Mongoose en respuestas con el código HTTP correcto
const manejarError = (res, error) => {
  if (error.name === 'ValidationError') {
    const mensajes = Object.values(error.errors).map((e) =>
      e.name === 'CastError' ? `El campo ${e.path} no tiene un valor válido` : e.message
    )
    return res.status(400).json({ mensaje: mensajes.join('. ') })
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ mensaje: 'El identificador no es válido' })
  }
  if (error.code === 11000) {
    return res.status(409).json({ mensaje: 'Ya existe un registro con esos datos' })
  }
  console.error(error)
  res.status(500).json({ mensaje: 'Error interno del servidor' })
}

module.exports = { manejarError }
