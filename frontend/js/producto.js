// Detalle del producto: foto, descripción, precio, stock y botón de agregar

const detalle = document.getElementById('detalle')
const estado = document.getElementById('estado')
const id = new URLSearchParams(location.search).get('id')

let producto = null

const pintar = () => {
  const sesion = obtenerSesion()
  const esAdmin = sesion && sesion.usuario.rol === 'admin'
  const agotado = producto.stock < 1

  const compra = esAdmin
    ? ''
    : `<div class="compra">
         <label for="cantidad">Cantidad</label>
         <input type="number" id="cantidad" min="1" max="${producto.stock}" value="1" ${agotado ? 'disabled' : ''}>
         <button type="button" id="btn-agregar" class="btn btn-acento" ${agotado ? 'disabled' : ''}>
           ${agotado ? 'Agotado' : 'Agregar al carrito'}
         </button>
       </div>`

  detalle.innerHTML = `
    <div class="detalle-foto">
      <img src="${escapar(urlImagen(producto.imagen))}" alt="${escapar(producto.nombre)}">
    </div>
    <div class="detalle-info">
      <span class="etiqueta">${escapar(producto.categoria)}</span>
      <h1>${escapar(producto.nombre)}</h1>
      <p class="precio precio-grande">${formatoPrecio(producto.precio)}</p>
      <p class="descripcion">${escapar(producto.descripcion)}</p>
      <p class="stock ${agotado ? 'stock-agotado' : ''}">
        ${agotado ? 'Sin unidades disponibles' : `Stock disponible: ${producto.stock} unidades`}
      </p>
      ${compra}
    </div>`

  document.title = `TecnoPunto | ${producto.nombre}`
  estado.hidden = true
  detalle.hidden = false

  const boton = document.getElementById('btn-agregar')
  if (boton) {
    boton.addEventListener('click', () => {
      const cantidad = Number(document.getElementById('cantidad').value)
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        mostrarAviso('Escribe una cantidad válida', 'error')
        return
      }
      agregarAlCarrito(producto, cantidad)
    })
  }
}

const cargar = async () => {
  if (!id) {
    estado.textContent = 'No se indicó ningún producto.'
    return
  }
  try {
    producto = await api(`/productos/${encodeURIComponent(id)}`)
    pintar()
  } catch (error) {
    estado.textContent = error.status === 404 || error.status === 400
      ? 'El producto no existe o fue eliminado.'
      : error.message
  }
}

cargar()
