// Panel de administración: gestión de productos (con foto) y estado de los pedidos

const ESTADOS = ['pendiente', 'enviado', 'entregado']

const formulario = document.getElementById('form-producto')
const tituloForm = document.getElementById('titulo-form')
const errorProducto = document.getElementById('error-producto')
const btnGuardar = document.getElementById('btn-guardar')
const btnCancelar = document.getElementById('btn-cancelar')
const inputImagen = document.getElementById('imagen')
const notaImagen = document.getElementById('nota-imagen')
const vistaPrevia = document.getElementById('vista-previa')
const tablaProductos = document.getElementById('tabla-productos')
const tablaPedidos = document.getElementById('tabla-pedidos')
const estadoProductos = document.getElementById('estado-productos')
const estadoPedidos = document.getElementById('estado-pedidos')

let productos = []
let editandoId = null

// ---------- Pestañas ----------
document.querySelectorAll('.pestana').forEach((pestana) => {
  pestana.addEventListener('click', () => {
    document.querySelectorAll('.pestana').forEach((p) => p.classList.remove('activa'))
    pestana.classList.add('activa')
    const nombre = pestana.dataset.pestana
    document.getElementById('seccion-productos').hidden = nombre !== 'productos'
    document.getElementById('seccion-pedidos').hidden = nombre !== 'pedidos'
    if (nombre === 'pedidos') cargarPedidos()
  })
})

// ---------- Productos ----------
const cargarProductos = async () => {
  try {
    productos = await api('/productos')
    tablaProductos.innerHTML = productos.map((p) => `
      <tr>
        <td><img class="miniatura" src="${escapar(urlImagen(p.imagen))}" alt="${escapar(p.nombre)}"></td>
        <td>${escapar(p.nombre)}</td>
        <td>${escapar(p.categoria)}</td>
        <td>${formatoPrecio(p.precio)}</td>
        <td>${p.stock}</td>
        <td class="celda-acciones">
          <button type="button" class="btn btn-claro" data-editar="${p._id}">Editar</button>
          <button type="button" class="btn btn-peligro" data-eliminar="${p._id}">Eliminar</button>
        </td>
      </tr>`).join('')
    estadoProductos.hidden = productos.length > 0
    estadoProductos.textContent = 'No hay productos registrados.'
  } catch (error) {
    estadoProductos.hidden = false
    estadoProductos.textContent = error.message
  }
}

const limpiarFormulario = () => {
  formulario.reset()
  editandoId = null
  tituloForm.textContent = 'Nuevo producto'
  btnGuardar.textContent = 'Crear producto'
  btnCancelar.hidden = true
  notaImagen.hidden = true
  vistaPrevia.hidden = true
  vistaPrevia.removeAttribute('src')
  errorProducto.hidden = true
}

const editarProducto = (id) => {
  const producto = productos.find((p) => p._id === id)
  if (!producto) return

  editandoId = id
  document.getElementById('nombre').value = producto.nombre
  document.getElementById('categoria').value = producto.categoria
  document.getElementById('precio').value = producto.precio
  document.getElementById('stock').value = producto.stock
  document.getElementById('descripcion').value = producto.descripcion
  inputImagen.value = ''

  tituloForm.textContent = `Editar: ${producto.nombre}`
  btnGuardar.textContent = 'Guardar cambios'
  btnCancelar.hidden = false
  notaImagen.hidden = false
  vistaPrevia.src = urlImagen(producto.imagen)
  vistaPrevia.hidden = false
  errorProducto.hidden = true
  formulario.scrollIntoView({ behavior: 'smooth' })
}

const eliminarProducto = async (id) => {
  const producto = productos.find((p) => p._id === id)
  if (!producto || !confirm(`¿Eliminar el producto "${producto.nombre}"?`)) return
  try {
    await api(`/productos/${id}`, { metodo: 'DELETE', auth: true })
    if (editandoId === id) limpiarFormulario()
    mostrarAviso('Producto eliminado')
    cargarProductos()
  } catch (error) {
    mostrarAviso(error.message, 'error')
  }
}

tablaProductos.addEventListener('click', (evento) => {
  const editar = evento.target.closest('[data-editar]')
  const eliminar = evento.target.closest('[data-eliminar]')
  if (editar) editarProducto(editar.dataset.editar)
  if (eliminar) eliminarProducto(eliminar.dataset.eliminar)
})

btnCancelar.addEventListener('click', limpiarFormulario)

// Vista previa de la foto elegida
inputImagen.addEventListener('change', () => {
  const archivo = inputImagen.files[0]
  if (!archivo) return
  vistaPrevia.src = URL.createObjectURL(archivo)
  vistaPrevia.hidden = false
})

const mostrarErrorProducto = (texto) => {
  errorProducto.textContent = texto
  errorProducto.hidden = false
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  errorProducto.hidden = true

  const nombre = document.getElementById('nombre').value.trim()
  const categoria = document.getElementById('categoria').value.trim()
  const descripcion = document.getElementById('descripcion').value.trim()
  const precio = Number(document.getElementById('precio').value)
  const stockTexto = document.getElementById('stock').value
  const stock = Number(stockTexto)
  const archivo = inputImagen.files[0]

  if (!nombre || !categoria || !descripcion) return mostrarErrorProducto('Completa nombre, categoría y descripción.')
  if (!(precio > 0)) return mostrarErrorProducto('El precio debe ser mayor que 0.')
  if (stockTexto === '' || !Number.isInteger(stock) || stock < 0) {
    return mostrarErrorProducto('El stock debe ser un número entero igual o mayor que 0.')
  }
  if (!editandoId && !archivo) return mostrarErrorProducto('Selecciona la foto del producto.')
  if (archivo && archivo.size > 2 * 1024 * 1024) return mostrarErrorProducto('La imagen no puede pesar más de 2 MB.')

  const formData = new FormData()
  formData.append('nombre', nombre)
  formData.append('categoria', categoria)
  formData.append('descripcion', descripcion)
  formData.append('precio', precio)
  formData.append('stock', stock)
  if (archivo) formData.append('imagen', archivo)

  btnGuardar.disabled = true
  try {
    if (editandoId) {
      await api(`/productos/${editandoId}`, { metodo: 'PUT', formData, auth: true })
      mostrarAviso('Producto actualizado')
    } else {
      await api('/productos', { metodo: 'POST', formData, auth: true })
      mostrarAviso('Producto creado')
    }
    limpiarFormulario()
    cargarProductos()
  } catch (error) {
    mostrarErrorProducto(error.message)
  } finally {
    btnGuardar.disabled = false
  }
})

// ---------- Pedidos ----------
const cargarPedidos = async () => {
  try {
    const pedidos = await api('/pedidos', { auth: true })
    tablaPedidos.innerHTML = pedidos.map((pedido) => `
      <tr>
        <td>#${escapar(pedido._id.slice(-6).toUpperCase())}</td>
        <td>${formatoFecha(pedido.fecha)}</td>
        <td>
          ${pedido.usuario ? `${escapar(pedido.usuario.nombre)}<br><small>${escapar(pedido.usuario.email)}</small>` : 'Usuario eliminado'}
        </td>
        <td>
          <ul class="lista-simple">
            ${pedido.items.map((item) => `<li>${item.cantidad} × ${escapar(item.nombre)}</li>`).join('')}
          </ul>
        </td>
        <td>${formatoPrecio(pedido.total)}</td>
        <td>
          <select data-estado="${pedido._id}" aria-label="Estado del pedido">
            ${ESTADOS.map((e) => `<option value="${e}" ${e === pedido.estado ? 'selected' : ''}>${e}</option>`).join('')}
          </select>
        </td>
      </tr>`).join('')
    estadoPedidos.hidden = pedidos.length > 0
    estadoPedidos.textContent = 'Todavía no hay pedidos.'
  } catch (error) {
    estadoPedidos.hidden = false
    estadoPedidos.textContent = error.message
  }
}

tablaPedidos.addEventListener('change', async (evento) => {
  const select = evento.target.closest('[data-estado]')
  if (!select) return
  try {
    await api(`/pedidos/${select.dataset.estado}/estado`, {
      metodo: 'PUT',
      datos: { estado: select.value },
      auth: true
    })
    mostrarAviso('Estado del pedido actualizado')
  } catch (error) {
    mostrarAviso(error.message, 'error')
    cargarPedidos()
  }
})

// Solo el administrador puede entrar a esta pantalla
if (requerirSesion('admin')) {
  cargarProductos()
}
