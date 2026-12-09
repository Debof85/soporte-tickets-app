import { useState } from 'react';
import Clientes from './components/Clientes.jsx';
import Encabezado from './components/Encabezado.jsx';
import Proyectos from './components/Proyectos.jsx';
import Tareas from './components/Tareas.jsx';

const secciones = [
  { id: 'clientes', etiqueta: 'Clientes', icono: '01' },
  { id: 'proyectos', etiqueta: 'Proyectos', icono: '02' },
  { id: 'tareas', etiqueta: 'Tareas', icono: '03' },
];

function App() {
  const [seccion, setSeccion] = useState('clientes');

  return (
    <div className="aplicacion">
      <aside className="barra-lateral">
        <a className="marca" href="#inicio" onClick={() => setSeccion('clientes')}>
          <span className="marca-icono">S</span>
          <span><strong>soporte</strong><small>GESTIÓN INTERNA</small></span>
        </a>
        <div className="navegacion-grupo">
          <p className="navegacion-titulo">ESPACIO DE TRABAJO</p>
          <nav aria-label="Secciones principales">
            {secciones.map((item) => (
              <button key={item.id} className={`enlace-nav ${seccion === item.id ? 'activo' : ''}`} onClick={() => setSeccion(item.id)} aria-current={seccion === item.id ? 'page' : undefined}>
                <span className="nav-numero">{item.icono}</span>{item.etiqueta}
              </button>
            ))}
          </nav>
        </div>
        <div className="lateral-pie"><span className="estado-conexion" /> Sistema de soporte <small>Panel de gestión</small></div>
      </aside>

      <main className="contenido-principal">
        <header className="barra-superior"><Encabezado titulo="Sistema de Gestión" /><span className="usuario"><span className="avatar">A</span> Administración</span></header>
        {seccion === 'clientes' && <Clientes />}
        {seccion === 'proyectos' && <Proyectos />}
        {seccion === 'tareas' && <Tareas />}
        <footer className="pie-pagina">Sistema de Gestión de Soporte <span>•</span> Proyecto integrador</footer>
      </main>
    </div>
  );
}

export default App;
