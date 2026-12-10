const fs = require('fs')
const path = require('path')
const multer = require('multer')

const carpeta = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(carpeta)) fs.mkdirSync(carpeta, { recursive: true })

const extensiones = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, carpeta),
  filename: (req, file, cb) => {
    const unico = `${Date.now()}-${Math.round(Math.random() * 1e6)}`
    cb(null, `prod-${unico}${extensiones[file.mimetype]}`)
  }
})

const fileFilter = (req, file, cb) => {
  if (extensiones[file.mimetype]) return cb(null, true)
  const error = new Error('La foto debe ser una imagen JPG, PNG, WEBP o GIF')
  error.status = 400
  cb(error)
}

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }
})
