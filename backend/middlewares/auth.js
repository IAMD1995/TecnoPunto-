const jwt = require('jsonwebtoken')

// Verifica que la petición traiga un token válido (401 si no)
const verificarToken = (req, res, next) => {
  const cabecera = req.headers.authorization || ''
  const [tipo, token] = cabecera.split(' ')

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Debes iniciar sesión para continuar' })
  }

  try {
    const datos = jwt.verify(token, process.env.JWT_SECRET)
    req.usuario = { id: datos.id, rol: datos.rol }
    next()
  } catch (error) {
    res.status(401).json({ mensaje: 'Token inválido o expirado' })
  }
}

// Verifica que el usuario tenga uno de los roles permitidos (403 si no)
const verificarRol = (...roles) => (req, res, next) => {
  if (!roles.includes(req.usuario.rol)) {
    return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción' })
  }
  next()
}

module.exports = { verificarToken, verificarRol }
