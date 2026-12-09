<<<<<<< HEAD
import { useEffect, useState } from 'react';

// La URL de la API se configura con la variable VITE_API_URL (archivo frontend/.env, ver .env.example).
// Si no está definida, se usa la API local por defecto.
const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/clientes`;
const FORMULARIO_VACIO = { nombre: '', mail: '', telefono: '' };
const MENSAJE_SIN_CONEXION =
  'No se pudo conectar con el servidor. Verificá que el backend esté encendido en http://localhost:3000';

// fetch() lanza un TypeError cuando no hay conexión con la API (por ejemplo, el backend está apagado).
function textoDeError(error) {
  return error instanceof TypeError ? MENSAJE_SIN_CONEXION : error.message;
=======
import { useCallback, useEffect, useState } from 'react';
import FormularioCliente from './FormularioCliente.jsx';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/clientes`;

function textoDeError(error) {
  return error instanceof TypeError
    ? 'No se pudo conectar con el servidor. Verificá que el backend esté encendido.'
    : error.message;
>>>>>>> 7d8cd9d (Implement React management modules)
}

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
<<<<<<< HEAD
  const [form, setForm] = useState(FORMULARIO_VACIO);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

  async function cargarClientes() {
    setCargando(true);
    try {
      const respuesta = await fetch(API_URL);
      if (!respuesta.ok) {
        throw new Error('Error al consultar clientes');
      }
      setClientes(await respuesta.json());
    } catch (error) {
      setMensaje({ tipo: 'error', texto: textoDeError(error) });
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarClientes();
  }, []);

  function handleChange(evento) {
    const { name, value } = evento.target;
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(evento) {
    evento.preventDefault();
    if (!form.nombre.trim()) {
      setMensaje({ tipo: 'error', texto: 'El nombre es obligatorio' });
      return;
    }
    setGuardando(true);
    setMensaje({ tipo: '', texto: '' });
    try {
      const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const datos = await respuesta.json();
      if (!respuesta.ok) {
        throw new Error(datos.error || 'No se pudo registrar el cliente');
      }
      setMensaje({ tipo: 'ok', texto: `Cliente registrado con ID ${datos.id_cliente}` });
      setForm(FORMULARIO_VACIO);
      await cargarClientes();
    } catch (error) {
      setMensaje({ tipo: 'error', texto: textoDeError(error) });
=======
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  const [clienteEditando, setClienteEditando] = useState(null);

  const cargarClientes = useCallback(async () => {
    const respuesta = await fetch(API_URL);
    const datos = await respuesta.json();
    if (!respuesta.ok) throw new Error(datos.error || 'No se pudieron cargar los clientes');
    setClientes(datos);
  }, []);

  useEffect(() => {
    cargarClientes()
      .catch((error) => setMensaje({ tipo: 'error', texto: textoDeError(error) }))
      .finally(() => setCargando(false));
  }, [cargarClientes]);

  async function guardarCliente(cliente) {
    setGuardando(true);
    setMensaje({ tipo: '', texto: '' });
    try {
      const respuesta = await fetch(clienteEditando ? `${API_URL}/${clienteEditando.id_cliente}` : API_URL, {
        method: clienteEditando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clienteEditando ? { ...clienteEditando, ...cliente } : cliente),
      });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudo registrar el cliente');

      await cargarClientes();
      setMensaje({ tipo: 'ok', texto: clienteEditando ? 'Cliente actualizado correctamente.' : 'Cliente registrado correctamente.' });
      setClienteEditando(null);
      return true;
    } catch (error) {
      setMensaje({ tipo: 'error', texto: textoDeError(error) });
      return false;
>>>>>>> 7d8cd9d (Implement React management modules)
    } finally {
      setGuardando(false);
    }
  }

<<<<<<< HEAD
  return (
    <section className="tarjeta">
      <h2>Gestión de Clientes</h2>

      <form className="formulario" onSubmit={handleSubmit}>
        <label>
          Nombre
          <input name="nombre" value={form.nombre} onChange={handleChange} />
        </label>
        <label>
          Email
          <input type="email" name="mail" value={form.mail} onChange={handleChange} />
        </label>
        <label>
          Teléfono
          <input name="telefono" value={form.telefono} onChange={handleChange} />
        </label>
        <button type="submit" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar'}
        </button>
      </form>

      {mensaje.texto && <p className={mensaje.tipo === 'ok' ? 'mensaje-ok' : 'mensaje-error'}>{mensaje.texto}</p>}

      <h3>Listado</h3>
      {cargando ? (
        <p>Cargando clientes...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Teléfono</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((cliente) => (
              <tr key={cliente.id_cliente}>
                <td>{cliente.id_cliente}</td>
                <td>{cliente.nombre}</td>
                <td>{cliente.mail}</td>
                <td>{cliente.telefono}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
=======
  async function eliminarCliente(cliente) {
    if (!window.confirm(`¿Eliminar al cliente ${cliente.nombre}?`)) return;
    setMensaje({ tipo: '', texto: '' });
    try {
      const respuesta = await fetch(`${API_URL}/${cliente.id_cliente}`, { method: 'DELETE' });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error || 'No se pudo eliminar el cliente');
      await cargarClientes();
      setMensaje({ tipo: 'ok', texto: 'Cliente eliminado correctamente.' });
      if (clienteEditando?.id_cliente === cliente.id_cliente) setClienteEditando(null);
    } catch (error) {
      setMensaje({ tipo: 'error', texto: textoDeError(error) });
    }
  }

  return (
    <section className="pagina-modulo" aria-labelledby="clientes-titulo">
      <div className="encabezado-modulo">
        <div>
          <p className="sobretitulo">Directorio</p>
          <h2 id="clientes-titulo">Clientes</h2>
          <p className="descripcion-modulo">Administrá los clientes y sus datos de contacto.</p>
        </div>
        <span className="contador">{clientes.length} registrados</span>
      </div>

      <FormularioCliente onGuardar={guardarCliente} guardando={guardando} clienteEditando={clienteEditando} onCancelarEdicion={() => setClienteEditando(null)} />

      {mensaje.texto && <p className={`aviso ${mensaje.tipo}`} role="status">{mensaje.texto}</p>}

      <section className="panel-listado" aria-labelledby="listado-clientes">
        <div className="titulo-listado">
          <h3 id="listado-clientes">Listado de clientes</h3>
          {!cargando && <span>{clientes.length} resultados</span>}
        </div>
        {cargando ? (
          <p className="estado-vacio">Cargando clientes…</p>
        ) : clientes.length === 0 ? (
          <p className="estado-vacio">Todavía no hay clientes registrados.</p>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead><tr><th>Cliente</th><th>Empresa</th><th>Email</th><th>Teléfono</th><th>Acciones</th></tr></thead>
              <tbody>
                {clientes.map((cliente) => (
                  <tr key={cliente.id_cliente}>
                    <td><span className="nombre-tabla">{cliente.nombre}</span><small>ID {cliente.id_cliente}</small></td>
                    <td>{cliente.empresa || '—'}</td>
                    <td>{cliente.mail || '—'}</td>
                    <td>{cliente.telefono || '—'}</td>
                    <td className="acciones-tabla"><button className="boton-texto" type="button" onClick={() => setClienteEditando(cliente)}>Editar</button><button className="boton-texto peligro" type="button" onClick={() => eliminarCliente(cliente)}>Eliminar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
>>>>>>> 7d8cd9d (Implement React management modules)
    </section>
  );
}

export default Clientes;
