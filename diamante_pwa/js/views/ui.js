const textosVacios = { nombre: 'Sin nombre', servicio: 'Sin seleccionar', fecha: 'Sin seleccionar', hora: 'Sin seleccionar', telefono: 'Sin teléfono' };

export function mostrarMensaje(elemento, texto, tipo = '') {
  elemento.textContent = texto;
  elemento.className = tipo ? `mensaje ${tipo}` : 'mensaje';
}

export function actualizarVistaPrevia(datos) {
  Object.entries(textosVacios).forEach(([campo, vacio]) => {
    const destino = document.getElementById(`preview-${campo}`);
    destino.textContent = datos[campo] || vacio;
  });
}

export function renderizarCitas(citas, onEditar, onEliminar) {
  const contenedor = document.getElementById('lista-citas');
  contenedor.replaceChildren();
  if (!citas.length) {
    const mensaje = document.createElement('p');
    mensaje.textContent = 'Todavía no tienes citas guardadas.';
    contenedor.append(mensaje);
    return;
  }
  citas.forEach(cita => {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'cita-card';
    const titulo = document.createElement('h3'); titulo.textContent = cita.servicio;
    tarjeta.append(titulo);
    const campos = [['Paciente', cita.nombre], ['Fecha', cita.fecha], ['Hora', cita.hora], ['Teléfono', cita.telefono]];
    campos.forEach(([etiqueta, valor]) => {
      const p = document.createElement('p');
      const strong = document.createElement('strong'); strong.textContent = `${etiqueta}: `;
      p.append(strong, document.createTextNode(valor)); tarjeta.append(p);
    });
    const estado = document.createElement('span'); estado.className = 'estado'; estado.textContent = cita.estado || 'Pendiente'; tarjeta.append(estado);
    const acciones = document.createElement('div'); acciones.className = 'acciones-cita';
    const editar = document.createElement('button'); editar.type = 'button'; editar.className = 'boton-secundario'; editar.textContent = 'Modificar'; editar.addEventListener('click', () => onEditar(cita));
    const eliminar = document.createElement('button'); eliminar.type = 'button'; eliminar.className = 'boton-peligro'; eliminar.textContent = 'Eliminar'; eliminar.addEventListener('click', () => onEliminar(cita.id));
    acciones.append(editar, eliminar); tarjeta.append(acciones); contenedor.append(tarjeta);
  });
}
