import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function Proyectos() {
  const [proyectos, setProyectos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [proyectoEditando, setProyectoEditando] = useState(null);
  const [form, setForm] = useState({ nombre: '', descripcion: '', estado: 'Pendiente', id_cliente: '' });

  async function cargarProyectos() {
    const respuesta = await fetch(`${API_BASE}/proyectos`);
    const datos = await respuesta.json();
    if (!respuesta.ok) throw new Error(datos.error || 'No se pudieron cargar los proyectos');
    setProyectos(datos);
  }

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/proyectos`).then(async (respuesta) => {
        const datos = await respuesta.json();
        if (!respuesta.ok) throw new Error(datos.error || 'No se pudieron cargar los proyectos');
        return datos;
      }),
      fetch(`${API_BASE}/clientes`).then(async (respuesta) => {
        const datos = await respuesta.json();
        if (!respuesta.ok) throw new Error(datos.error || 'No se pudieron cargar los clientes');
        return datos;
      }),
    ]).then(([listaProyectos, listaClientes]) => {
      setProyectos(listaProyectos);
      setClientes(listaClientes);
    }).catch((e) => setError(e instanceof TypeError ? 'No se pudo conectar con el servidor.' : e.message))
      .finally(() => setCargando(false));
  }, []);

  async function handleSubmit(evento) {
    evento.preventDefault();
    setError('');
    setMensaje('');
    setGuardando(true);
    try {
      const respuesta = await fetch(proyectoEditando ? `${API_BASE}/proyectos/${proyectoEditando.id_proyecto}` : `${API_BASE}/proyectos`, {
        method: proyectoEditando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, nombre: form.nombre.trim(), descripcion: form.descripcion.trim(), id_cliente: Number(form.id_cliente) }),
      });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudo registrar el proyecto');
      await cargarProyectos();
      setForm({ nombre: '', descripcion: '', estado: 'Pendiente', id_cliente: '' });
      setMensaje(proyectoEditando ? 'Proyecto actualizado correctamente.' : 'Proyecto registrado correctamente.');
      setProyectoEditando(null);
    } catch (e) {
      setError(e instanceof TypeError ? 'No se pudo conectar con el servidor.' : e.message);
    } finally {
      setGuardando(false);
    }
  }

  function editarProyecto(proyecto) {
    setProyectoEditando(proyecto);
    setForm({ nombre: proyecto.nombre || '', descripcion: proyecto.descripcion || '', estado: proyecto.estado || 'Pendiente', id_cliente: String(proyecto.id_cliente || '') });
    setError('');
    setMensaje('');
  }

  function cancelarEdicion() {
    setProyectoEditando(null);
    setForm({ nombre: '', descripcion: '', estado: 'Pendiente', id_cliente: '' });
  }

  async function eliminarProyecto(proyecto) {
    if (!window.confirm(`¿Eliminar el proyecto ${proyecto.nombre}?`)) return;
    setError('');
    setMensaje('');
    try {
      const respuesta = await fetch(`${API_BASE}/proyectos/${proyecto.id_proyecto}`, { method: 'DELETE' });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudo eliminar el proyecto');
      await cargarProyectos();
      setMensaje('Proyecto eliminado correctamente.');
      if (proyectoEditando?.id_proyecto === proyecto.id_proyecto) cancelarEdicion();
    } catch (e) {
      setError(e instanceof TypeError ? 'No se pudo conectar con el servidor.' : e.message);
    }
  }

  const nombreCliente = (id) => clientes.find((cliente) => String(cliente.id_cliente) === String(id))?.nombre || `Cliente #${id}`;

  return (
    <section className="pagina-modulo" aria-labelledby="proyectos-titulo">
      <div className="encabezado-modulo"><div><p className="sobretitulo">Trabajo</p><h2 id="proyectos-titulo">Proyectos</h2><p className="descripcion-modulo">Proyectos registrados y clientes asociados.</p></div><span className="contador">{proyectos.length} proyectos</span></div>
      {error && <p className="aviso error" role="alert">{error}</p>}
      {mensaje && <p className="aviso ok" role="status">{mensaje}</p>}
      <form className="formulario-cliente" onSubmit={handleSubmit}>
        <div className="formulario-titulo"><div><p className="sobretitulo">{proyectoEditando ? 'Editar registro' : 'Nuevo registro'}</p><h3>{proyectoEditando ? 'Actualizar proyecto' : 'Agregar proyecto'}</h3></div></div>
        <div className="campos-cliente">
          <label>Nombre del proyecto<input required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Ej. Portal web" /></label>
          <label>Descripción<input value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} placeholder="Descripción breve" /></label>
          <label>Estado<select required value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })}><option>Pendiente</option><option>En desarrollo</option><option>Finalizado</option></select></label>
          <label>Cliente<select required value={form.id_cliente} onChange={(e) => setForm({ ...form, id_cliente: e.target.value })}><option value="">Seleccionar cliente</option>{clientes.map((cliente) => <option key={cliente.id_cliente} value={cliente.id_cliente}>{cliente.nombre}</option>)}</select></label>
          <div className="acciones-formulario"><button className="boton-principal" type="submit" disabled={guardando || clientes.length === 0}>{guardando ? 'Guardando…' : proyectoEditando ? 'Actualizar proyecto' : 'Guardar proyecto'}</button>{proyectoEditando && <button className="boton-secundario" type="button" onClick={cancelarEdicion}>Cancelar</button>}</div>
        </div>
      </form>
      <section className="panel-listado"><div className="titulo-listado"><h3>Listado de proyectos</h3></div>
        {cargando ? <p className="estado-vacio">Cargando proyectos…</p> : proyectos.length === 0 ? <p className="estado-vacio">Todavía no hay proyectos registrados.</p> : (
          <div className="tarjetas-registros">
            {proyectos.map((proyecto) => (
              <article className="registro" key={proyecto.id_proyecto}>
                <div className="registro-cabecera"><span className="registro-id">Proyecto #{proyecto.id_proyecto}</span><span className={`etiqueta estado-${(proyecto.estado || '').toLowerCase().replaceAll(' ', '-')}`}>{proyecto.estado || 'Sin estado'}</span></div>
                <h4>{proyecto.nombre}</h4>
                <p className="registro-descripcion">{proyecto.descripcion || 'Sin descripción.'}</p>
                <div className="relacion">Cliente <strong>{nombreCliente(proyecto.id_cliente)}</strong></div>
                <div className="acciones-registro"><button className="boton-texto" type="button" onClick={() => editarProyecto(proyecto)}>Editar</button><button className="boton-texto peligro" type="button" onClick={() => eliminarProyecto(proyecto)}>Eliminar</button></div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default Proyectos;
