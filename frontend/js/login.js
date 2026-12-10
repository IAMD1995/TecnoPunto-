// Inicio de sesión: valida el formulario, guarda el token y redirige según el rol

const formulario = document.getElementById('form-login')
const mensajeError = document.getElementById('error')
const mensajeOk = document.getElementById('mensaje-ok')
const parametros = new URLSearchParams(location.search)

// Solo se permite volver a una página propia del sitio
const destino = () => {
  const volver = parametros.get('volver') || ''
  return /^[a-z-]+\.html$/.test(volver) ? volver : 'index.html'
}

if (obtenerSesion()) location.replace('index.html')

if (parametros.get('registrado')) {
  mensajeOk.textContent = 'Cuenta creada. Ya puedes iniciar sesión.'
  mensajeOk.hidden = false
}

const mostrarError = (texto) => {
  mensajeError.textContent = texto
  mensajeError.hidden = false
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  mensajeError.hidden = true
  mensajeOk.hidden = true

  const email = document.getElementById('email').value.trim()
  const password = document.getElementById('password').value

  if (!email || !password) return mostrarError('Escribe tu email y tu contraseña.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return mostrarError('El email no es válido.')

  const boton = formulario.querySelector('button[type="submit"]')
  boton.disabled = true
  try {
    const { token, usuario } = await api('/auth/login', { metodo: 'POST', datos: { email, password } })
    guardarSesion(token, usuario)
    location.href = usuario.rol === 'admin' ? 'admin.html' : destino()
  } catch (error) {
    mostrarError(error.message)
    boton.disabled = false
  }
})
