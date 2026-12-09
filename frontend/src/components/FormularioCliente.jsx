import { useEffect, useState } from 'react';

const FORMULARIO_VACIO = { nombre: '', mail: '', telefono: '' };

function FormularioCliente({ onGuardar, guardando, clienteEditando, onCancelarEdicion }) {
  const [form, setForm] = useState(FORMULARIO_VACIO);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(clienteEditando ? {
      nombre: clienteEditando.nombre || '',
      mail: clienteEditando.mail || '',
      telefono: clienteEditando.telefono || '',
    } : FORMULARIO_VACIO);
    setError('');
  }, [clienteEditando]);

  function handleChange(evento) {
    setForm((actual) => ({ ...actual, [evento.target.name]: evento.target.value }));
  }

  async function handleSubmit(evento) {
    evento.preventDefault();
    setError('');
    if (!form.nombre.trim() || !form.mail.trim()) {
      setError('Completá el nombre y el email para registrar el cliente.');
      return;
    }
    const guardado = await onGuardar({
      nombre: form.nombre.trim(),
      mail: form.mail.trim(),
      telefono: form.telefono.trim(),
    });
    if (guardado) {
      setForm(FORMULARIO_VACIO);
      if (clienteEditando) onCancelarEdicion();
    }
  }

  return (
    <form className="formulario-cliente" onSubmit={handleSubmit}>
      <div className="formulario-titulo">
        <div><p className="sobretitulo">{clienteEditando ? 'Editar registro' : 'Nuevo registro'}</p><h3>{clienteEditando ? 'Actualizar cliente' : 'Agregar cliente'}</h3></div>
      </div>
      <div className="campos-cliente">
        <label>Nombre completo<input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Ej. Martina Gómez" autoComplete="name" /></label>
        <label>Correo electrónico<input type="email" name="mail" value={form.mail} onChange={handleChange} placeholder="nombre@empresa.com" autoComplete="email" /></label>
        <label>Teléfono <span className="opcional">(opcional)</span><input name="telefono" value={form.telefono} onChange={handleChange} placeholder="+54 9…" autoComplete="tel" /></label>
        <div className="acciones-formulario"><button className="boton-principal" type="submit" disabled={guardando}>{guardando ? 'Guardando…' : clienteEditando ? 'Actualizar cliente' : 'Guardar cliente'}</button>{clienteEditando && <button className="boton-secundario" type="button" onClick={onCancelarEdicion}>Cancelar</button>}</div>
      </div>
      {error && <p className="aviso error" role="alert">{error}</p>}
    </form>
  );
}

export default FormularioCliente;
