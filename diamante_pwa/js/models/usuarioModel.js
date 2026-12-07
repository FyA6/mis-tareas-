import { ejecutarTransaccion, obtenerTodos } from './database.js';

async function hashPassword(password, saltBase64 = null) {
  if (!crypto.subtle) throw new Error('Este navegador no permite proteger la contraseña. Abre DIAMANTE mediante HTTPS o localhost.');
  const salt = saltBase64
    ? Uint8Array.from(atob(saltBase64), character => character.charCodeAt(0))
    : crypto.getRandomValues(new Uint8Array(16));
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, material, 256);
  const hash = [...new Uint8Array(bits)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  const saltEncoded = btoa(String.fromCharCode(...salt));
  return { hash, salt: saltEncoded };
}

export async function crearUsuario(datos) {
  const usuarios = await obtenerTodos('usuarios');
  const email = datos.email.trim().toLowerCase();
  const nickname = datos.nickname.trim().toLowerCase();
  if (usuarios.some(user => user.email === email)) throw new Error('Este correo electrónico ya está registrado.');
  if (usuarios.some(user => user.nickname.toLowerCase() === nickname)) throw new Error('Este nickname ya está registrado.');
  const credencial = await hashPassword(datos.password);
  const usuario = {
    nombre: datos.nombre.trim(), nacimiento: datos.nacimiento, telefono: datos.telefono,
    direccion: datos.direccion.trim(), email, nickname: datos.nickname.trim(),
    passwordHash: credencial.hash, passwordSalt: credencial.salt, createdAt: new Date().toISOString()
  };
  const id = await ejecutarTransaccion('usuarios', 'readwrite', store => store.add(usuario));
  return { id, nombre: usuario.nombre, email: usuario.email, nickname: usuario.nickname };
}

export async function autenticarUsuario(email, password) {
  const usuarios = await obtenerTodos('usuarios');
  const usuario = usuarios.find(item => item.email === email.trim().toLowerCase());
  if (!usuario || usuario.passwordHash !== (await hashPassword(password, usuario.passwordSalt)).hash) throw new Error('Correo o contraseña incorrectos.');
  return { id: usuario.id, nombre: usuario.nombre, email: usuario.email, nickname: usuario.nickname };
}
