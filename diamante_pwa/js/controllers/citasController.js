import { crearCita, listarCitas, actualizarCita, eliminarCita } from '../models/citaModel.js';
import { mostrarMensaje, actualizarVistaPrevia, renderizarCitas } from '../views/ui.js';

export function iniciarControlCitas(getUsuario) {
  const form = document.getElementById('form-cita');
  const mensaje = document.getElementById('mensaje-cita');
  const fecha = document.getElementById('cita-fecha');
  const campos = ['nombre', 'servicio', 'fecha', 'hora', 'telefono'];
  const obtenerDatos = () => Object.fromEntries(campos.map(campo => [campo, document.getElementById(`cita-${campo}`).value]));
  const idInput = document.getElementById('cita-id');
  const titulo = document.getElementById('titulo-form-cita');
  const botonGuardar = document.getElementById('btn-guardar-cita');
  const botonCancelar = document.getElementById('btn-cancelar-edicion');
  fecha.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  function limpiarFormulario() {
    form.reset(); idInput.value = ''; titulo.textContent = 'Agendar cita'; botonGuardar.textContent = 'Guardar cita'; botonCancelar.hidden = true;
    actualizarVistaPrevia({}); fecha.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  campos.forEach(campo => document.getElementById(`cita-${campo}`).addEventListener('input', () => actualizarVistaPrevia(obtenerDatos())));
  botonCancelar.addEventListener('click', limpiarFormulario);

  form.addEventListener('submit', async event => {
    event.preventDefault(); botonGuardar.disabled = true;
    try {
      const datos = obtenerDatos();
      if (idInput.value) {
        await actualizarCita(idInput.value, datos, getUsuario().id);
        mostrarMensaje(mensaje, 'La cita se modificó correctamente.', 'exito');
      } else {
        await crearCita(datos, getUsuario().id);
        mostrarMensaje(mensaje, 'La cita se guardó correctamente.', 'exito');
      }
      limpiarFormulario(); await cargarCitas();
    } catch (error) { mostrarMensaje(mensaje, error.message, 'error'); }
    finally { botonGuardar.disabled = false; }
  });

  async function cargarCitas() {
    const contenedor = document.getElementById('lista-citas');
    contenedor.textContent = 'Cargando citas...';
    try {
      const citas = await listarCitas(getUsuario().id);
      renderizarCitas(citas, editarCita, borrarCita);
    } catch (error) { contenedor.textContent = error.message; }
  }

  function editarCita(cita) {
    idInput.value = cita.id;
    campos.forEach(campo => { document.getElementById(`cita-${campo}`).value = cita[campo]; });
    actualizarVistaPrevia(cita); titulo.textContent = 'Modificar cita'; botonGuardar.textContent = 'Guardar cambios'; botonCancelar.hidden = false;
    mostrarMensaje(mensaje, 'Editando la cita seleccionada.');
    window.location.hash = '#/agendar';
  }

  async function borrarCita(id) {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta cita?')) return;
    try { await eliminarCita(id, getUsuario().id); await cargarCitas(); mostrarMensaje(mensaje, 'La cita se eliminó correctamente.', 'exito'); }
    catch (error) { window.alert(error.message); }
  }

  document.getElementById('btn-actualizar').addEventListener('click', cargarCitas);
  return { cargarCitas, limpiarFormulario };
}
