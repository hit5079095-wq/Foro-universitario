import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAbrirModal } from '../../hooks/useModalRuta.js';
import { useCerrarSesion } from '../../hooks/useCerrarSesion.js';

// Contenido de #authContainer (parte de la cabecera)
export default function AuthControl() {
  const { user, autenticado } = useAuth();
  const abrirModal = useAbrirModal();
  const cerrarSesion = useCerrarSesion();

  if (autenticado) {
    return (
      <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
        {user.rol === 'admin' && (
          <Link
            to="/admin"
            className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-iush-purple border border-purple-200 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-full transition-colors"
            title="Panel de administración"
          >
            <i className="fa-solid fa-shield-halved"></i>
            <span>Panel</span>
          </Link>
        )}
        <Link to="/perfil" className="flex items-center gap-2 group" title="Ver mi perfil">
          <div className="w-8 h-8 rounded-full bg-iush-navy text-white flex items-center justify-center font-bold text-xs uppercase">
            {user.nombre.charAt(0)}
          </div>
          <div className="hidden md:flex flex-col text-left leading-tight">
            <span className="text-xs font-bold text-slate-800 group-hover:text-iush-teal truncate max-w-[120px]">{user.nombre}</span>
            <span className="text-[10px] text-iush-teal font-medium uppercase">{user.rol === 'admin' ? '🛡️ Moderador' : 'Estudiante'}</span>
          </div>
        </Link>
        <button onClick={cerrarSesion} className="p-2 text-slate-400 hover:text-rose-600 transition-colors text-xs ml-1" title="Cerrar sesión">
          <i className="fa-solid fa-arrow-right-from-bracket"></i>
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => abrirModal('/login')}
      className="border border-slate-300 hover:border-iush-navy text-slate-700 hover:text-iush-navy text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-full transition-colors flex items-center gap-1.5"
    >
      <i className="fa-regular fa-user"></i>
      <span>Ingresar</span>
    </button>
  );
}
