// Historial del cliente: fecha, productos, total y estado de cada pedido

const contenedor = document.getElementById('pedidos')
const estado = document.getElementById('estado')
const mensajeOk = document.getElementById('mensaje-ok')

const tarjetaPedido = (pedido) => `
  <article class="pedido">
    <header class="pedido-cabecera">
      <div>
        <strong>Pedido #${escapar(pedido._id.slice(-6).toUpperCase())}</strong>
        <span>${formatoFecha(pedido.fecha)}</span>
      </div>
      <span class="estado-pedido estado-${escapar(pedido.estado)}">${escapar(pedido.estado)}</span>
    </header>
    <ul class="pedido-items">
      ${pedido.items.map((item) => `
        <li>
          <span>${item.cantidad} × ${escapar(item.nombre)}</span>
          <span>${formatoPrecio(item.precio * item.cantidad)}</span>
        </li>`).join('')}
    </ul>
    <p class="pedido-total">Total: <strong>${formatoPrecio(pedido.total)}</strong></p>
  </article>`

const cargar = async () => {
  try {
    const pedidos = await api('/pedidos/mis-pedidos', { auth: true })
    contenedor.innerHTML = pedidos.map(tarjetaPedido).join('')
    estado.hidden = pedidos.length > 0
    if (pedidos.length === 0) {
      estado.innerHTML = 'Todavía no has hecho pedidos. <a href="index.html">Ver el catálogo</a>'
    }
  } catch (error) {
    estado.hidden = false
    estado.textContent = error.message
  }
}

if (requerirSesion('cliente')) {
  if (new URLSearchParams(location.search).get('nuevo')) {
    mensajeOk.textContent = 'Tu pedido se registró correctamente.'
    mensajeOk.hidden = false
  }
  cargar()
}
