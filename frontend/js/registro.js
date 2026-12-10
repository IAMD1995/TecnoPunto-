// Registro de clientes: valida el formulario y crea la cuenta

const formulario = document.getElementById('form-registro')
const mensajeError = document.getElementById('error')

if (obtenerSesion()) location.replace('index.html')

const mostrarError = (texto) => {
  mensajeError.textContent = texto
  mensajeError.hidden = false
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault()
  mensajeError.hidden = true

  const nombre = document.getElementById('nombre').value.trim()
  const email = document.getElementById('email').value.trim()
  const password = document.getElementById('password').value
  const confirmar = document.getElementById('confirmar').value

  if (!nombre || !email || !password || !confirmar) return mostrarError('Completa todos los campos.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return mostrarError('El email no es válido.')
  if (password.length < 6) return mostrarError('La contraseña debe tener al menos 6 caracteres.')
  if (password !== confirmar) return mostrarError('Las contraseñas no coinciden.')

  const boton = formulario.querySelector('button[type="submit"]')
  boton.disabled = true
  try {
    await api('/auth/registro', { metodo: 'POST', datos: { nombre, email, password } })
    location.href = 'login.html?registrado=1'
  } catch (error) {
    mostrarError(error.message)
    boton.disabled = false
  }
})
