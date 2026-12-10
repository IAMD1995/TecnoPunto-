// Funciones compartidas por todas las pantallas: sesión, peticiones, carrito y navegación

// ---------- Sesión ----------
const obtenerSesion = () => {
  try {
    const token = localStorage.getItem('token')
    const usuario = JSON.parse(localStorage.getItem('usuario'))
    return token && usuario ? { token, usuario } : null
  } catch (error) {
    return null
  }
}

const guardarSesion = (token, usuario) => {
  localStorage.setItem('token', token)
  localStorage.setItem('usuario', JSON.stringify(usuario))
}

const cerrarSesion = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('usuario')
}

// Redirige al login si no hay sesión (o si el rol no corresponde)
const requerirSesion = (rol) => {
  const sesion = obtenerSesion()
  if (!sesion) {
    const pagina = location.pathname.split('/').pop() || 'index.html'
    location.replace(`login.html?volver=${encodeURIComponent(pagina)}`)
    return null
  }
  if (rol && sesion.usuario.rol !== rol) {
    location.replace('index.html')
    return null
  }
  return sesion
}

// ---------- Peticiones a la API ----------
const api = async (ruta, opciones = {}) => {
  const { metodo = 'GET', datos, formData, auth = false } = opciones
  const headers = {}
  const sesion = obtenerSesion()

  if (auth && sesion) headers.Authorization = `Bearer ${sesion.token}`

  let body
  if (formData) {
    body = formData
  } else if (datos !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(datos)
  }

  let respuesta
  try {
    respuesta = await fetch(API_URL + ruta, { method: metodo, headers, body })
  } catch (error) {
    throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté encendido.')
  }

  let contenido = null
  try {
    contenido = await respuesta.json()
  } catch (error) {
    contenido = null
  }

  if (!respuesta.ok) {
    // Token vencido o inválido: se cierra la sesión y se vuelve al login
    if (respuesta.status === 401 && auth) {
      cerrarSesion()
      location.replace('login.html')
    }
    const error = new Error((contenido && contenido.mensaje) || 'Ocurrió un error inesperado')
    error.status = respuesta.status
    throw error
  }
  return contenido
}

// ---------- Carrito (localStorage) ----------
const obtenerCarrito = () => {
  try {
    const carrito = JSON.parse(localStorage.getItem('carrito'))
    return Array.isArray(carrito) ? carrito : []
  } catch (error) {
    return []
  }
}

const guardarCarrito = (carrito) => {
  localStorage.setItem('carrito', JSON.stringify(carrito))
  actualizarContador()
}

const contarCarrito = () => obtenerCarrito().reduce((suma, item) => suma + item.cantidad, 0)

// Agrega un producto respetando el stock disponible
const agregarAlCarrito = (producto, cantidad = 1) => {
  const carrito = obtenerCarrito()
  const item = carrito.find((i) => i.id === producto._id)
  const actual = item ? item.cantidad : 0

  if (producto.stock < 1) {
    mostrarAviso('Este producto está agotado', 'error')
    return
  }
  if (actual + cantidad > producto.stock) {
    mostrarAviso(`Solo hay ${producto.stock} unidades disponibles`, 'error')
    return
  }

  if (item) {
    item.cantidad += cantidad
    item.stock = producto.stock
    item.precio = producto.precio
  } else {
    carrito.push({
      id: producto._id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      stock: producto.stock,
      cantidad
    })
  }
  guardarCarrito(carrito)
  mostrarAviso(`"${producto.nombre}" se agregó al carrito`)
}

// ---------- Utilidades ----------
const escapar = (texto) => String(texto == null ? '' : texto)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const formatoPrecio = (valor) =>
  'RD$ ' + Number(valor).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const formatoFecha = (fecha) =>
  new Date(fecha).toLocaleString('es-DO', { dateStyle: 'medium', timeStyle: 'short' })

const urlImagen = (imagen) => {
  if (!imagen) return ''
  return /^https?:\/\//.test(imagen) ? imagen : `${API_URL}/${imagen}`
}

let temporizadorAviso
const mostrarAviso = (mensaje, tipo = 'ok') => {
  const aviso = document.getElementById('aviso')
  if (!aviso) return
  aviso.textContent = mensaje
  aviso.className = `aviso aviso-${tipo}`
  aviso.hidden = false
  clearTimeout(temporizadorAviso)
  temporizadorAviso = setTimeout(() => { aviso.hidden = true }, 3000)
}

// ---------- Barra de navegación según el rol ----------
const actualizarContador = () => {
  const contador = document.getElementById('contador-carrito')
  if (contador) contador.textContent = contarCarrito()
}

const pintarNavbar = () => {
  const navbar = document.getElementById('navbar')
  if (!navbar) return
  const sesion = obtenerSesion()
  const rol = sesion ? sesion.usuario.rol : null

  let enlaces = '<a href="index.html">Catálogo</a>'

  if (rol === 'admin') {
    enlaces += '<a href="admin.html">Panel de administración</a>'
  } else {
    enlaces += '<a href="carrito.html">Carrito <span id="contador-carrito" class="contador">0</span></a>'
    if (rol === 'cliente') enlaces += '<a href="mis-pedidos.html">Mis pedidos</a>'
  }

  if (sesion) {
    enlaces += `<span class="saludo">Hola, ${escapar(sesion.usuario.nombre)}</span>`
    enlaces += '<button type="button" id="btn-salir" class="btn btn-claro">Cerrar sesión</button>'
  } else {
    enlaces += '<a href="login.html">Iniciar sesión</a>'
    enlaces += '<a href="registro.html" class="btn btn-acento">Registrarse</a>'
  }

  navbar.innerHTML = `
    <div class="navbar-contenido">
      <a href="index.html" class="logo">Tecno<span>Punto</span></a>
      <nav class="navbar-enlaces">${enlaces}</nav>
    </div>`

  const salir = document.getElementById('btn-salir')
  if (salir) {
    salir.addEventListener('click', () => {
      cerrarSesion()
      location.href = 'index.html'
    })
  }
  actualizarContador()
}

document.addEventListener('DOMContentLoaded', pintarNavbar)
