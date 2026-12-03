import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCerrarSesion } from '../../hooks/useCerrarSesion.js';

const SECCIONES = [
  { to: '/admin', end: true, icono: 'fa-solid fa-gauge-high', texto: 'Resumen' },
  { to: '/admin/metricas', icono: 'fa-solid fa-chart-line', texto: 'Métricas clave' },
  { to: '/admin/usuarios', icono: 'fa-solid fa-users', texto: 'Usuarios' },
  { to: '/admin/reportes', icono: 'fa-solid fa-flag', texto: 'Reportes' },
  { to: '/admin/anuncios', icono: 'fa-solid fa-bullhorn', texto: 'Anuncios' }
];

const claseEnlace = ({ isActive }) =>
  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
    isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:text-white hover:bg-white/5'
  }`;

// Página independiente del foro: barra lateral propia y sin cabecera pública.
export default function AdminLayout() {
  const { user } = useAuth();
  const cerrarSesion = useCerrarSesion();
  const { pathname } = useLocation();
  // Con llaves: en navegadores recientes scrollTo devuelve una Promise, y un efecto
  // solo puede devolver una función de limpieza (o nada).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 text-slate-800">
      <aside className="bg-iush-dark text-white lg:w-60 lg:min-h-screen lg:sticky lg:top-0 lg:h-screen flex flex-col shrink-0">
        <div className="px-5 py-4 border-b border-white/10">
          <span className="text-[10px] font-bold tracking-widest text-iush-accent uppercase">Panel de administración</span>
          <div className="font-display text-lg font-extrabold leading-tight">Salazar y Herrera</div>
        </div>

        <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto" aria-label="Secciones del panel">
          {SECCIONES.map((s) => (
            <NavLink key={s.to} to={s.to} end={s.end} className={claseEnlace}>
              <i className={`${s.icono} w-4 text-center`}></i>
              <span>{s.texto}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto p-3 border-t border-white/10 hidden lg:block space-y-1">
          <Link to="/" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/5">
            <i className="fa-solid fa-arrow-left w-4 text-center"></i>
            <span>Ver el foro</span>
          </Link>
          <div className="px-3 pt-2 text-xs text-slate-400 truncate" title={user.correo}>{user.nombre}</div>
          <button onClick={cerrarSesion} className="px-3 text-xs text-rose-300 hover:text-rose-200">Cerrar sesión</button>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <div className="lg:hidden flex justify-between items-center px-4 py-2 bg-white border-b border-slate-200 text-xs">
          <Link to="/" className="text-slate-600 hover:text-iush-teal"><i className="fa-solid fa-arrow-left mr-1"></i>Ver el foro</Link>
          <button onClick={cerrarSesion} className="text-rose-600">Cerrar sesión</button>
        </div>
        <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function Encabezado({ titulo, descripcion, accion }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">{titulo}</h1>
        {descripcion && <p className="text-sm text-slate-500 mt-1 max-w-2xl">{descripcion}</p>}
      </div>
      {accion}
    </div>
  );
}
