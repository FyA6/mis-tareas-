import { crearUsuario, autenticarUsuario } from '../models/usuarioModel.js';
import { mostrarMensaje } from '../views/ui.js';

export function iniciarControlAutenticacion({ setUsuario, actualizarNavegacion, irA }) {
  const formRegistro = document.getElementById('form-registro');
  const formLogin = document.getElementById('form-login');
  const tabLogin = document.getElementById('tab-login');
  const tabRegistro = document.getElementById('tab-register');
  const mensajeRegistro = document.getElementById('mensaje-registro');
  const mensajeLogin = document.getElementById('mensaje-login');

  function seleccionarPestana(modo) {
    const login = modo === 'login';
    tabLogin.classList.toggle('active', login); tabRegistro.classList.toggle('active', !login);
    tabLogin.setAttribute('aria-selected', String(login)); tabRegistro.setAttribute('aria-selected', String(!login));
    formLogin.classList.toggle('active', login); formRegistro.classList.toggle('active', !login);
  }

  tabLogin.addEventListener('click', () => seleccionarPestana('login'));
  tabRegistro.addEventListener('click', () => seleccionarPestana('registro'));

  formRegistro.addEventListener('submit', async event => {
    event.preventDefault();
    const button = formRegistro.querySelector('button[type="submit"]'); button.disabled = true;
    mostrarMensaje(mensajeRegistro, 'Registrando...');
    const datos = Object.fromEntries(new FormData(formRegistro).entries());
    try {
      if (datos.password.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.');
      if (!/^\d{10}$/.test(datos.telefono)) throw new Error('El teléfono debe contener 10 dígitos.');
      const usuario = await crearUsuario(datos);
      formRegistro.reset(); seleccionarPestana('login');
      document.getElementById('login-email').value = usuario.email;
      mostrarMensaje(mensajeRegistro, '');
      mostrarMensaje(mensajeLogin, 'Registro correcto. Ya puedes iniciar sesión.', 'exito');
    } catch (error) { mostrarMensaje(mensajeRegistro, error.message, 'error'); }
    finally { button.disabled = false; }
  });

  formLogin.addEventListener('submit', async event => {
    event.preventDefault();
    const button = formLogin.querySelector('button[type="submit"]'); button.disabled = true;
    mostrarMensaje(mensajeLogin, 'Verificando...');
    const datos = new FormData(formLogin);
    try {
      const usuario = await autenticarUsuario(datos.get('email'), datos.get('password'));
      setUsuario(usuario); sessionStorage.setItem('diamanteUsuarioId', String(usuario.id));
      actualizarNavegacion(); formLogin.reset(); mostrarMensaje(mensajeLogin, ''); irA('inicio');
    } catch (error) { mostrarMensaje(mensajeLogin, error.message, 'error'); }
    finally { button.disabled = false; }
  });

  document.getElementById('nav-logout').addEventListener('click', event => {
    event.preventDefault(); sessionStorage.removeItem('diamanteUsuarioId'); setUsuario(null); actualizarNavegacion(); irA('login');
  });
}
