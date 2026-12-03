import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { cambiarEstadoUsuario, cambiarRolUsuario, eliminarUsuario, listarUsuariosAdmin } from '../../api/admin.js';
import { useAccionAdmin, useCargaAdmin } from '../../hooks/useCargaAdmin.js';
import { useConfirmar } from '../../hooks/useConfirmar.jsx';
import { formatDate, formatFechaHora, formatNumero } from '../../utils/formato.js';
import { BotonRefrescar, Cargando, ErrorCarga, INPUT_ADMIN, Panel } from '../../components/admin/ui.jsx';
import Paginacion from '../../components/admin/Paginacion.jsx';
import { Encabezado } from './AdminLayout.jsx';

export default function AdminUsuariosPage() {
  const { user } = useAuth();
  const accion = useAccionAdmin();
  const confirmar = useConfirmar();
  const [busqueda, setBusqueda] = useState('');
  const [filtros, setFiltros] = useState({ q: '', rol: '', estado: '', pagina: 1 });

  // Búsqueda con debounce de 300 ms.
  useEffect(() => {
    const t = setTimeout(() => setFiltros((f) => (f.q === busqueda ? f : { ...f, q: busqueda, pagina: 1 })), 300);
    return () => clearTimeout(t);
  }, [busqueda]);

  const carga = useCargaAdmin(() => listarUsuariosAdmin(filtros), [filtros]);
  const usuarios = carga.datos || [];
  const total = carga.respuesta?.total ?? 0;
  const cambiar = (campo) => (e) => setFiltros((f) => ({ ...f, [campo]: e.target.value, pagina: 1 }));

  async function suspender(u) {
    const activo = !u.activo;
    if (!activo && !(await confirmar({
      titulo: `¿Suspender la cuenta de ${u.nombre}?`,
      mensaje: 'No podrá iniciar sesión hasta que la reactives.',
      textoConfirmar: 'Suspender',
      peligro: true
    }))) return;
    if (await accion(() => cambiarEstadoUsuario(u.id, activo))) carga.recargar();
  }

  async function cambiarRol(u, rol) {
    if (rol === 'admin' && !(await confirmar({
      titulo: `¿Dar permisos de administrador a ${u.nombre}?`,
      textoConfirmar: 'Dar permisos'
    }))) return;
    if (await accion(() => cambiarRolUsuario(u.id, rol), 'Rol actualizado')) carga.recargar();
  }

  async function eliminar(u) {
    const confirmado = await confirmar({
      titulo: `¿Eliminar definitivamente la cuenta de ${u.nombre} (${u.correo})?`,
      mensaje: `Se borrarán también sus ${u.totalReportes} reportes, ${u.totalComentarios} comentarios y ${u.totalVotos} apoyos. Esta acción no se puede deshacer.`,
      textoConfirmar: 'Eliminar cuenta',
      peligro: true
    });
    if (confirmado && (await accion(() => eliminarUsuario(u.id)))) carga.recargar();
  }

  return (
    <>
      <Encabezado
        titulo="Usuarios"
        descripcion="Gestiona las cuentas de la plataforma. Solo se muestra información de cuenta y actividad: las contraseñas se guardan cifradas (bcrypt) y nunca llegan a este panel."
        accion={<BotonRefrescar onClick={carga.recargar} />}
      />

      <Panel>
        <div className="flex flex-wrap gap-2 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
            <input type="search" placeholder="Buscar por nombre o correo…" value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)} className={`${INPUT_ADMIN} w-full pl-8`} />
          </div>
          <select value={filtros.rol} onChange={cambiar('rol')} className={INPUT_ADMIN} aria-label="Filtrar por rol">
            <option value="">Todos los roles</option>
            <option value="estudiante">Estudiantes</option>
            <option value="admin">Administradores</option>
          </select>
          <select value={filtros.estado} onChange={cambiar('estado')} className={INPUT_ADMIN} aria-label="Filtrar por estado">
            <option value="">Todos los estados</option>
            <option value="activo">Activas</option>
            <option value="suspendido">Suspendidas</option>
          </select>
        </div>

        <p className="text-xs text-slate-500 mb-3">{formatNumero(total)} cuenta{total === 1 ? '' : 's'} encontradas</p>

        {carga.estado === 'cargando' && <Cargando />}
        {carga.estado === 'error' && <ErrorCarga mensaje={carga.mensaje} onReintentar={carga.recargar} />}
        {carga.estado === 'ok' && (
          <div className="overflow-x-auto -mx-5">
            <table className="w-full text-xs text-left">
              <thead className="text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-2 font-semibold">Usuario</th>
                  <th className="px-3 py-2 font-semibold">Rol</th>
                  <th className="px-3 py-2 font-semibold">Estado</th>
                  <th className="px-3 py-2 font-semibold">Registro</th>
                  <th className="px-3 py-2 font-semibold">Último acceso</th>
                  <th className="px-3 py-2 font-semibold text-right" title="Reportes · Comentarios · Apoyos">Actividad</th>
                  <th className="px-5 py-2 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => {
                  const yo = u.id === user.id;
                  return (
                    <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50/60">
                      <td className="px-5 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-iush-navy text-white flex items-center justify-center font-bold uppercase shrink-0">
                            {u.nombre.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-800 truncate">{u.nombre}{yo && <span className="text-slate-400 font-normal"> (tú)</span>}</div>
                            <div className="text-slate-500 truncate">{u.correo}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <select value={u.rol} disabled={yo} onChange={(e) => cambiarRol(u, e.target.value)}
                          className="bg-transparent border border-slate-200 rounded px-1.5 py-1 disabled:opacity-60" aria-label={`Rol de ${u.nombre}`}>
                          <option value="estudiante">Estudiante</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                          u.activo ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                          <i className={u.activo ? 'fa-solid fa-check' : 'fa-solid fa-ban'}></i>
                          {u.activo ? 'Activa' : 'Suspendida'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap" title={formatFechaHora(u.creadoEn)}>{formatDate(u.creadoEn)}</td>
                      <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap" title={formatFechaHora(u.ultimoAcceso)}>
                        {u.ultimoAcceso ? formatDate(u.ultimoAcceso) : <span className="text-slate-400">Nunca</span>}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-slate-600 whitespace-nowrap">
                        {u.totalReportes} · {u.totalComentarios} · {u.totalVotos}
                      </td>
                      <td className="px-5 py-2.5 text-right whitespace-nowrap">
                        <button onClick={() => suspender(u)} disabled={yo}
                          className="px-2 py-1 rounded text-slate-500 hover:text-amber-600 hover:bg-amber-50 disabled:opacity-30 disabled:pointer-events-none"
                          title={u.activo ? 'Suspender cuenta' : 'Reactivar cuenta'}>
                          <i className={u.activo ? 'fa-solid fa-user-lock' : 'fa-solid fa-user-check'}></i>
                        </button>
                        <button onClick={() => eliminar(u)} disabled={yo}
                          className="px-2 py-1 rounded text-slate-500 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 disabled:pointer-events-none"
                          title="Eliminar cuenta">
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!usuarios.length && (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-400">No hay cuentas con esos filtros.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <Paginacion respuesta={carga.respuesta} onPagina={(pagina) => setFiltros((f) => ({ ...f, pagina }))} />
      </Panel>
    </>
  );
}
