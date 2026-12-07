import { validarCita } from '../js/models/citaModel.js';
const salida = document.getElementById('resultados');
let correctas = 0;
let fallidas = 0;
const fechaFutura = new Date(); fechaFutura.setDate(fechaFutura.getDate() + 7);
const fecha = `${fechaFutura.getFullYear()}-${String(fechaFutura.getMonth()+1).padStart(2,'0')}-${String(fechaFutura.getDate()).padStart(2,'0')}`;
const citaValida = { nombre: 'Prueba', servicio: 'Masaje Estético', fecha, hora: '10:30', telefono: '3312345678' };
function prueba(nombre, funcion, debeFallar = false) {
  try { funcion(); if (debeFallar) throw new Error('La prueba debía rechazar los datos.'); correctas++; agregar(`✔ ${nombre}`, true); }
  catch (error) { if (debeFallar && error.message !== 'La prueba debía rechazar los datos.') { correctas++; agregar(`✔ ${nombre}`, true); } else { fallidas++; agregar(`✘ ${nombre}: ${error.message}`, false); } }
}
function agregar(texto, ok) { const p = document.createElement('p'); p.textContent = texto; p.style.color = ok ? 'green' : 'crimson'; salida.append(p); }
prueba('Acepta una cita con datos válidos', () => validarCita(citaValida));
prueba('Rechaza un nombre vacío', () => validarCita({ ...citaValida, nombre: '' }), true);
prueba('Rechaza un servicio no permitido', () => validarCita({ ...citaValida, servicio: 'Servicio inexistente' }), true);
prueba('Rechaza un teléfono que no tiene 10 dígitos', () => validarCita({ ...citaValida, telefono: '12345' }), true);
prueba('Rechaza una hora incorrecta', () => validarCita({ ...citaValida, hora: '28:90' }), true);
const resumen = document.createElement('h2'); resumen.textContent = `Resultado: ${correctas} correctas, ${fallidas} fallidas.`; salida.prepend(resumen);
