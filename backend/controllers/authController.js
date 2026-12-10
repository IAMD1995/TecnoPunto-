const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')
const { manejarError } = require('../middlewares/errores')

const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// POST /auth/registro
const registro = async (req, res) => {
  try {
    const nombre = String(req.body.nombre || '').trim()
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Nombre, email y contraseña son obligatorios' })
    }
    if (!formatoEmail.test(email)) {
      return res.status(400).json({ mensaje: 'El email no es válido' })
    }
    if (password.length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' })
    }

    const existe = await Usuario.findOne({ email })
    if (existe) {
      return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese email' })
    }

    // El registro público siempre crea clientes: el rol no se toma del navegador
    const usuario = await Usuario.create({
      nombre,
      email,
      password: await bcrypt.hash(password, 10),
      rol: 'cliente'
    })

    res.status(201).json({
      mensaje: 'Cuenta creada correctamente',
      usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }
    })
  } catch (error) {
    manejarError(res, error)
  }
}

// POST /auth/login
const login = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Email y contraseña son obligatorios' })
    }

    const usuario = await Usuario.findOne({ email })
    const coincide = usuario ? await bcrypt.compare(password, usuario.password) : false
    if (!coincide) {
      return res.status(401).json({ mensaje: 'Email o contraseña incorrectos' })
    }

    const token = jwt.sign(
      { id: usuario._id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    )

    res.status(200).json({
      token,
      usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }
    })
  } catch (error) {
    manejarError(res, error)
  }
}

module.exports = { registro, login }
