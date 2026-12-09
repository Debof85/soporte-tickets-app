import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function Tareas() {
  const [tareas, setTareas] = useState([]);
  const [proyectos, setProyectos] = useState([]);
  const [proyectoSeleccionado, setProyectoSeleccionado] = useState('todos');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [recarga, setRecarga] = useState(0);
  const [tareaEditando, setTareaEditando] = useState(null);
  const [formEdicion, setFormEdicion] = useState({ nombre: '', estado: 'Pendiente', prioridad: 'Media', id_proyecto: '' });

  useEffect(() => {
    fetch(`${API_BASE}/proyectos`).then(async (respuesta) => {
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudieron cargar los proyectos');
      setProyectos(datos);
    }).catch((e) => setError(e instanceof TypeError ? 'No se pudo conectar con el servidor.' : e.message));
  }, []);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError('');
    setMensaje('');
    const url = proyectoSeleccionado === 'todos'
      ? `${API_BASE}/tareas`
      : `${API_BASE}/proyectos/${proyectoSeleccionado}/tareas`;
    fetch(url).then(async (respuesta) => {
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudieron cargar las tareas');
      if (vigente) {
        setTareas(datos);
        setMensaje('Tareas cargadas correctamente.');
      }
    }).catch((e) => {
      if (vigente) setError(e instanceof TypeError ? 'No se pudo conectar con el servidor.' : e.message);
    }).finally(() => { if (vigente) setCargando(false); });
    return () => { vigente = false; };
  }, [proyectoSeleccionado, recarga]);

  const visibles = tareas;
  const nombreProyecto = (id) => proyectos.find((proyecto) => String(proyecto.id_proyecto) === String(id))?.nombre || `Proyecto #${id}`;

  function iniciarEdicion(tarea) {
    setTareaEditando(tarea.id_tarea);
    setFormEdicion({ nombre: tarea.nombre || '', estado: tarea.estado || 'Pendiente', prioridad: tarea.prioridad || 'Media', id_proyecto: String(tarea.id_proyecto || '') });
    setError('');
    setMensaje('');
  }

  async function guardarEdicion(evento) {
    evento.preventDefault();
    setError('');
    setMensaje('');
    try {
      const respuesta = await fetch(`${API_BASE}/tareas/${tareaEditando}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formEdicion, nombre: formEdicion.nombre.trim(), id_proyecto: Number(formEdicion.id_proyecto) }),
      });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudo actualizar la tarea');
      setTareaEditando(null);
      setMensaje('Tarea actualizada correctamente.');
      setRecarga((actual) => actual + 1);
    } catch (e) {
      setError(e instanceof TypeError ? 'No se pudo conectar con el servidor.' : e.message);
    }
  }

  async function eliminarTarea(tarea) {
    if (!window.confirm(`¿Eliminar la tarea ${tarea.nombre}?`)) return;
    setError('');
    setMensaje('');
    try {
      const respuesta = await fetch(`${API_BASE}/tareas/${tarea.id_tarea}`, { method: 'DELETE' });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudo eliminar la tarea');
      if (tareaEditando === tarea.id_tarea) setTareaEditando(null);
      setMensaje('Tarea eliminada correctamente.');
      setRecarga((actual) => actual + 1);
    } catch (e) {
      setError(e instanceof TypeError ? 'No se pudo conectar con el servidor.' : e.message);
    }
  }

  return (
    <section className="pagina-modulo" aria-labelledby="tareas-titulo">
      <div className="encabezado-modulo"><div><p className="sobretitulo">Seguimiento</p><h2 id="tareas-titulo">Tareas</h2><p className="descripcion-modulo">Actividades, estados y prioridades de cada proyecto.</p></div><span className="contador">{visibles.length} tareas</span></div>
      {error && <p className="aviso error" role="alert">{error}</p>}
      {mensaje && <p className="aviso ok" role="status">{mensaje}</p>}
      <section className="panel-listado"><div className="titulo-listado"><h3>Listado de tareas</h3><label className="filtro-proyecto">Proyecto<select value={proyectoSeleccionado} onChange={(evento) => setProyectoSeleccionado(evento.target.value)}><option value="todos">Todos los proyectos</option>{proyectos.map((proyecto) => <option key={proyecto.id_proyecto} value={String(proyecto.id_proyecto)}>{proyecto.nombre}</option>)}</select></label></div>
        {cargando ? <p className="estado-vacio">Cargando tareas…</p> : visibles.length === 0 ? <p className="estado-vacio">No hay tareas para mostrar.</p> : (
          <div className="tabla-contenedor"><table><thead><tr><th>Tarea</th><th>Proyecto</th><th>Estado</th><th>Prioridad</th><th>Acciones</th></tr></thead><tbody>
            {visibles.map((tarea) => <tr key={tarea.id_tarea}>
              {tareaEditando === tarea.id_tarea ? <>
                <td><input className="entrada-tabla" required value={formEdicion.nombre} onChange={(e) => setFormEdicion({ ...formEdicion, nombre: e.target.value })} /></td>
                <td><select className="entrada-tabla" value={formEdicion.id_proyecto} onChange={(e) => setFormEdicion({ ...formEdicion, id_proyecto: e.target.value })}>{proyectos.map((proyecto) => <option key={proyecto.id_proyecto} value={proyecto.id_proyecto}>{proyecto.nombre}</option>)}</select></td>
                <td><select className="entrada-tabla" value={formEdicion.estado} onChange={(e) => setFormEdicion({ ...formEdicion, estado: e.target.value })}><option>Pendiente</option><option>En desarrollo</option><option>Finalizada</option></select></td>
                <td><select className="entrada-tabla" value={formEdicion.prioridad} onChange={(e) => setFormEdicion({ ...formEdicion, prioridad: e.target.value })}><option>Baja</option><option>Media</option><option>Alta</option></select></td>
                <td className="acciones-tabla"><button className="boton-texto" type="button" onClick={guardarEdicion}>Guardar</button><button className="boton-texto" type="button" onClick={() => setTareaEditando(null)}>Cancelar</button></td>
              </> : <>
                <td><span className="nombre-tabla">{tarea.nombre}</span><small>ID {tarea.id_tarea}</small></td><td>{nombreProyecto(tarea.id_proyecto)}</td><td><span className="etiqueta">{tarea.estado}</span></td><td><span className={`prioridad prioridad-${(tarea.prioridad || '').toLowerCase()}`}>{tarea.prioridad || 'Media'}</span></td>
                <td className="acciones-tabla"><button className="boton-texto" type="button" onClick={() => iniciarEdicion(tarea)}>Editar</button><button className="boton-texto peligro" type="button" onClick={() => eliminarTarea(tarea)}>Eliminar</button></td>
              </>}
            </tr>)}
          </tbody></table></div>
        )}
      </section>
    </section>
  );
}

export default Tareas;
