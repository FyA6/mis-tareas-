import { iniciarControlAutenticacion } from './controllers/authController.js';
import { iniciarControlCitas } from './controllers/citasController.js';
import { obtenerPorId } from './models/database.js';

const rutasProtegidas = ['inicio', 'servicios', 'agendar', 'citas', 'contacto'];
let usuarioActual = null;
let citasController;
const navLogin = document.getElementById('nav-login');
const navLogout = document.getElementById('nav-logout');
const navProtegidos = document.querySelectorAll('#nav-inicio, #nav-servicios, #nav-agendar, #nav-citas, #nav-contacto');
const vistas = document.querySelectorAll('.view-module');
const navLinks = document.querySelectorAll('.nav-link');

function actualizarNavegacion() {
  const autenticado = Boolean(usuarioActual);
  navLogin.hidden = autenticado; navLogout.hidden = !autenticado;
  navProtegidos.forEach(link => { link.hidden = !autenticado; });
  document.getElementById('saludo').textContent = autenticado ? `Hola, ${usuarioActual.nombre}` : '';
}
function irA(ruta) { window.location.hash = `#/${ruta}`; }
function manejarRuta() {
  const solicitada = (window.location.hash || '#/login').replace('#/', '');
  const ruta = usuarioActual ? (rutasProtegidas.includes(solicitada) ? solicitada : 'inicio') : 'login';
  if (window.location.hash !== `#/${ruta}`) { window.location.hash = `#/${ruta}`; return; }
  navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#/${ruta}`));
  vistas.forEach(vista => vista.classList.toggle('active', vista.id === `view-${ruta}`));
  if (ruta === 'citas' && citasController) citasController.cargarCitas();
}

async function restaurarSesionLocal() {
  const id = sessionStorage.getItem('diamanteUsuarioId');
  if (!id) return;
  try {
    const usuario = await obtenerPorId('usuarios', id);
    if (usuario) usuarioActual = { id: usuario.id, nombre: usuario.nombre, email: usuario.email, nickname: usuario.nickname };
    else sessionStorage.removeItem('diamanteUsuarioId');
  } catch (error) { console.error('No se pudo restaurar la sesión local:', error); }
}

async function iniciarAplicacion() {
  await restaurarSesionLocal();
  citasController = iniciarControlCitas(() => usuarioActual);
  iniciarControlAutenticacion({ setUsuario: usuario => { usuarioActual = usuario; }, actualizarNavegacion, irA });
  actualizarNavegacion();
  window.addEventListener('hashchange', manejarRuta);
  manejarRuta();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    try { await navigator.serviceWorker.register('./service-worker.js'); }
    catch (error) { console.error('No se pudo registrar el Service Worker:', error); }
  }
}

document.addEventListener('DOMContentLoaded', iniciarAplicacion);
