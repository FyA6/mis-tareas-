import { ejecutarTransaccion, obtenerTodos, obtenerPorId } from './database.js';

export const SERVICIOS_VALIDOS = ['Masaje Estético', 'Medicina Alternativa', 'Masaje Terapéutico'];

export function validarCita(datos) {
  if (!datos.nombre?.trim() || !datos.servicio || !datos.fecha || !datos.hora || !datos.telefono) throw new Error('Completa todos los campos de la cita.');
  if (!SERVICIOS_VALIDOS.includes(datos.servicio)) throw new Error('Selecciona un servicio válido.');
  if (!/^\d{10}$/.test(datos.telefono)) throw new Error('El teléfono debe contener exactamente 10 dígitos.');
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const fecha = new Date(`${datos.fecha}T00:00:00`);
  if (Number.isNaN(fecha.getTime()) || fecha < hoy) throw new Error('La fecha de la cita no puede estar en el pasado.');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(datos.hora)) throw new Error('Selecciona una hora válida.');
}

export async function crearCita(datos, usuarioId) {
  validarCita(datos);
  const cita = { ...datos, nombre: datos.nombre.trim(), usuarioId, estado: 'Pendiente', createdAt: new Date().toISOString(), updatedAt: null };
  return ejecutarTransaccion('citas', 'readwrite', store => store.add(cita));
}

export async function listarCitas(usuarioId) {
  const citas = await obtenerTodos('citas');
  return citas.filter(cita => cita.usuarioId === usuarioId).sort((a, b) => `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`));
}

export async function actualizarCita(id, datos, usuarioId) {
  validarCita(datos);
  const cita = await obtenerPorId('citas', id);
  if (!cita || cita.usuarioId !== usuarioId) throw new Error('No se encontró la cita que deseas modificar.');
  const actualizada = { ...cita, ...datos, nombre: datos.nombre.trim(), updatedAt: new Date().toISOString() };
  await ejecutarTransaccion('citas', 'readwrite', store => store.put(actualizada));
  return actualizada;
}

export async function eliminarCita(id, usuarioId) {
  const cita = await obtenerPorId('citas', id);
  if (!cita || cita.usuarioId !== usuarioId) throw new Error('No se encontró la cita que deseas eliminar.');
  await ejecutarTransaccion('citas', 'readwrite', store => store.delete(Number(id)));
}
