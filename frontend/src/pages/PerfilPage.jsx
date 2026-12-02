import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useMisReportes } from '../hooks/useReportes.js';
import { useAccionesReporte } from '../hooks/useAccionesReporte.js';
import { useCerrarSesion } from '../hooks/useCerrarSesion.js';
import ReportList from '../components/reportes/ReportList.jsx';

function Dato({ valor, etiqueta, color }) {
  return (
    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
      <div className={`text-xl font-bold font-display tabular-nums ${color}`}>{valor}</div>
      <div className="text-[11px] text-slate-500 uppercase tracking-wider font-medium">{etiqueta}</div>
    </div>
  );
}

// Página privada del usuario: sus datos y sus inconformidades publicadas.
export default function PerfilPage() {
  const { user } = useAuth();
  const lista = useMisReportes();
  const acciones = useAccionesReporte();
  const cerrarSesion = useCerrarSesion();

  const reportes = lista.tipo === 'ok' ? lista.reportes : null;
  const contar = (fn) => (reportes ? reportes.reduce((acc, r) => acc + fn(r), 0) : '--');
  const esAdmin = user.rol === 'admin';

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-iush-teal mb-4">
        <i className="fa-solid fa-arrow-left"></i>
        <span>Volver al foro</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <aside className="space-y-6 lg:order-2">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 rounded-full bg-iush-teal text-white flex items-center justify-center text-xl font-bold uppercase">
                {user.nombre.charAt(0)}
              </div>
              <div className="min-w-0">
                <h1 className="font-display font-bold text-slate-900 text-base truncate">{user.nombre}</h1>
                <p className="text-xs text-slate-500 truncate">{user.correo || 'Cuenta activa'}</p>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-semibold ${esAdmin ? 'bg-purple-100 text-purple-700' : 'bg-sky-100 text-sky-800'}`}>
                  {esAdmin ? 'Administrador' : 'Estudiante Activo'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Dato valor={reportes ? reportes.length : '--'} etiqueta="Reportes" color="text-iush-navy" />
              <Dato valor={contar((r) => r.totalVotos || 0)} etiqueta="Apoyos" color="text-iush-teal" />
              <Dato valor={contar((r) => (r.estado === 'resuelto' ? 1 : 0))} etiqueta="Resueltos" color="text-emerald-600" />
            </div>

            <div className="pt-3 mt-4 border-t border-slate-100 flex justify-between items-center text-xs">
              <span className="text-slate-500">Sesión iniciada</span>
              <button onClick={cerrarSesion} className="text-rose-600 hover:underline font-medium">Cerrar sesión</button>
            </div>
          </div>
        </aside>

        <section className="lg:col-span-2 lg:order-1">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display font-bold text-slate-900 text-lg">Mis inconformidades</h2>
            <button
              onClick={acciones.nuevoReporte}
              className="bg-iush-teal hover:bg-iush-teal-hover text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors flex items-center gap-2"
            >
              <i className="fa-solid fa-plus text-xs"></i>
              <span>Nueva</span>
            </button>
          </div>

          <div>
            <ReportList
              lista={lista}
              isAdmin={acciones.isAdmin}
              onVotar={acciones.votar}
              onAbrirDetalle={acciones.abrirDetalle}
              onCambiarEstado={acciones.cambiarEstado}
              onNuevoReporte={acciones.nuevoReporte}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
