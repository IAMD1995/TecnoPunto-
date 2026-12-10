require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')

const productos = [
  { nombre: 'Mouse inalámbrico', descripcion: 'Mouse óptico inalámbrico con 6 botones y receptor USB.',
    precio: 850, categoria: 'accesorios', stock: 20, imagen: 'uploads/mouse.jpg' },
  { nombre: 'Teclado mecánico RGB', descripcion: 'Teclado mecánico en español con iluminación RGB y switches azules.',
    precio: 2950, categoria: 'accesorios', stock: 12, imagen: 'uploads/teclado.jpg' },
  { nombre: 'Webcam Full HD', descripcion: 'Cámara web 1080p con micrófono integrado, ideal para videollamadas.',
    precio: 2100, categoria: 'accesorios', stock: 9, imagen: 'uploads/webcam.jpg' },
  { nombre: 'Cable USB-C 2 m', descripcion: 'Cable USB-C a USB-C de 2 metros con carga rápida de 60 W.',
    precio: 350, categoria: 'accesorios', stock: 50, imagen: 'uploads/cable.jpg' },
  { nombre: 'Audífonos Bluetooth', descripcion: 'Audífonos de diadema con Bluetooth 5.0 y 30 horas de batería.',
    precio: 1890, categoria: 'audio', stock: 15, imagen: 'uploads/audifonos.jpg' },
  { nombre: 'Bocina portátil', descripcion: 'Bocina Bluetooth resistente al agua con 12 horas de reproducción.',
    precio: 2400, categoria: 'audio', stock: 10, imagen: 'uploads/bocina.jpg' },
  { nombre: 'Memoria USB 64 GB', descripcion: 'Memoria USB 3.1 de 64 GB con cuerpo metálico.',
    precio: 550, categoria: 'almacenamiento', stock: 40, imagen: 'uploads/usb.jpg' },
  { nombre: 'Disco SSD externo 1 TB', descripcion: 'Disco de estado sólido externo de 1 TB con conexión USB-C.',
    precio: 5900, categoria: 'almacenamiento', stock: 8, imagen: 'uploads/ssd.jpg' }
]

const sembrar = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('Falta la variable MONGODB_URI en el archivo .env')
    }
    await mongoose.connect(process.env.MONGODB_URI)

    // Borrar datos anteriores
    await Producto.deleteMany({})
    await Usuario.deleteMany({})
    await Pedido.deleteMany({})

    await Producto.insertMany(productos)

    await Usuario.create({
      nombre: 'Administrador',
      email: 'admin@tienda.com',
      password: await bcrypt.hash('admin123', 10),
      rol: 'admin'
    })

    await Usuario.create({
      nombre: 'Cliente de Prueba',
      email: 'cliente@tienda.com',
      password: await bcrypt.hash('cliente123', 10),
      rol: 'cliente'
    })

    console.log('Datos de prueba creados')
    console.log(`- ${productos.length} productos`)
    console.log('- Admin:   admin@tienda.com / admin123')
    console.log('- Cliente: cliente@tienda.com / cliente123')
  } catch (error) {
    console.error('Error al sembrar los datos:', error)
  } finally {
    await mongoose.disconnect()
  }
}

sembrar()
