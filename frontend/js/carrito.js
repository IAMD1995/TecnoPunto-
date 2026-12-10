// Carrito: cantidades editables, quitar productos, total y realizar pedido

const lista = document.getElementById('lista')
const resumen = document.getElementById('resumen')
const estado = document.getElementById('estado')
const mensajeError = document.getElementById('error')
const total = document.getElementById('total')
const btnPedido = document.getElementById('btn-pedido')
const btnVaciar = document.getElementById('btn-vaciar')

const pintar = () => {
  const carrito = obtenerCarrito()

  if (carrito.length === 0) {
    lista.innerHTML = ''
    resumen.hidden = true
    estado.hidden = false
    estado.innerHTML = 'Tu carrito está vacío. <a href="index.html">Ver el catálogo</a>'
    return
  }

  estado.hidden = true
  resumen.hidden = false

  lista.innerHTML = carrito.map((item) => `
    <article class="carrito-item">
      <img src="${escapar(urlImagen(item.imagen))}" alt="${escapar(item.nombre)}">
      <div class="carrito-nombre">
        <a href="producto.html?id=${item.id}">${escapar(item.nombre)}</a>
        <span>${formatoPrecio(item.precio)} c/u</span>
      </div>
      <div class="campo campo-cantidad">
        <label for="cant-${item.id}">Cantidad</label>
        <input type="number" id="cant-${item.id}" min="1" max="${item.stock}" value="${item.cantidad}" data-cantidad="${item.id}">
      </div>
      <p class="carrito-subtotal">${formatoPrecio(item.precio * item.cantidad)}</p>
      <button type="button" class="btn btn-peligro" data-quitar="${item.id}">Quitar</button>
    </article>`).join('')

  const suma = carrito.reduce((acumulado, item) => acumulado + item.precio * item.cantidad, 0)
  total.textContent = formatoPrecio(suma)
}

// Cambiar la cantidad de un producto
lista.addEventListener('change', (evento) => {
  const input = evento.target.closest('[data-cantidad]')
  if (!input) return

  const carrito = obtenerCarrito()
  const item = carrito.find((i) => i.id === input.dataset.cantidad)
  if (!item) return

  let cantidad = Math.floor(Number(input.value))
  if (!Number.isFinite(cantidad) || cantidad < 1) cantidad = 1
  if (cantidad > item.stock) {
    cantidad = item.stock
    mostrarAviso(`Solo hay ${item.stock} unidades disponibles`, 'error')
  }

  item.cantidad = cantidad
  guardarCarrito(carrito)
  pintar()
})

// Quitar un producto
lista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-quitar]')
  if (!boton) return
  guardarCarrito(obtenerCarrito().filter((item) => item.id !== boton.dataset.quitar))
  pintar()
})

btnVaciar.addEventListener('click', () => {
  guardarCarrito([])
  pintar()
})

// Realizar el pedido: solo se envían el id y la cantidad; el backend calcula el total
btnPedido.addEventListener('click', async () => {
  mensajeError.hidden = true
  const sesion = obtenerSesion()

  if (!sesion) {
    location.href = 'login.html?volver=carrito.html'
    return
  }
  if (sesion.usuario.rol !== 'cliente') {
    mensajeError.textContent = 'Solo los clientes pueden realizar pedidos.'
    mensajeError.hidden = false
    return
  }

  const items = obtenerCarrito().map((item) => ({ producto: item.id, cantidad: item.cantidad }))

  btnPedido.disabled = true
  try {
    await api('/pedidos', { metodo: 'POST', datos: { items }, auth: true })
    guardarCarrito([])
    location.href = 'mis-pedidos.html?nuevo=1'
  } catch (error) {
    mensajeError.textContent = error.message
    mensajeError.hidden = false
    btnPedido.disabled = false
  }
})

pintar()
