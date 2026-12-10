// Catálogo: tarjetas de productos, buscador por nombre y filtro por categoría

const catalogo = document.getElementById('catalogo')
const estado = document.getElementById('estado')
const inputBuscar = document.getElementById('buscar')
const selectCategoria = document.getElementById('categoria')

let productos = []
const esAdmin = () => {
  const sesion = obtenerSesion()
  return sesion && sesion.usuario.rol === 'admin'
}

const tarjeta = (producto) => {
  const agotado = producto.stock < 1
  const boton = esAdmin()
    ? ''
    : `<button type="button" class="btn btn-acento" data-agregar="${producto._id}" ${agotado ? 'disabled' : ''}>
         ${agotado ? 'Agotado' : 'Agregar al carrito'}
       </button>`

  return `
    <article class="tarjeta">
      <a href="producto.html?id=${producto._id}" class="tarjeta-foto">
        <img src="${escapar(urlImagen(producto.imagen))}" alt="${escapar(producto.nombre)}">
      </a>
      <div class="tarjeta-cuerpo">
        <span class="etiqueta">${escapar(producto.categoria)}</span>
        <h2><a href="producto.html?id=${producto._id}">${escapar(producto.nombre)}</a></h2>
        <p class="precio">${formatoPrecio(producto.precio)}</p>
        ${boton}
      </div>
    </article>`
}

const cargarProductos = async () => {
  const parametros = new URLSearchParams()
  const buscar = inputBuscar.value.trim()
  if (buscar) parametros.set('buscar', buscar)
  if (selectCategoria.value) parametros.set('categoria', selectCategoria.value)
  const consulta = parametros.toString()

  try {
    productos = await api(`/productos${consulta ? `?${consulta}` : ''}`)
    catalogo.innerHTML = productos.map(tarjeta).join('')
    estado.textContent = productos.length ? '' : 'No se encontraron productos con esos criterios.'
    estado.hidden = productos.length > 0
  } catch (error) {
    catalogo.innerHTML = ''
    estado.hidden = false
    estado.textContent = error.message
  }
}

const cargarCategorias = async () => {
  try {
    const categorias = await api('/productos/categorias')
    categorias.forEach((categoria) => {
      const opcion = document.createElement('option')
      opcion.value = categoria
      opcion.textContent = categoria.charAt(0).toUpperCase() + categoria.slice(1)
      selectCategoria.appendChild(opcion)
    })
  } catch (error) {
    // Si falla, el filtro queda solo con "Todas las categorías"
  }
}

// Buscar mientras se escribe (con una pequeña espera)
let espera
inputBuscar.addEventListener('input', () => {
  clearTimeout(espera)
  espera = setTimeout(cargarProductos, 300)
})

selectCategoria.addEventListener('change', cargarProductos)

catalogo.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-agregar]')
  if (!boton) return
  const producto = productos.find((p) => p._id === boton.dataset.agregar)
  if (producto) agregarAlCarrito(producto, 1)
})

cargarCategorias()
cargarProductos()
