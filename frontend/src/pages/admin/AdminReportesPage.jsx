import { useEffect, useState } from 'react';
import { useForo } from '../../context/ForoContext.jsx';
import { eliminarReporte, listarReportesAdmin } from '../../api/admin.js';
import { cambiarEstado } from '../../api/reportes.js';
import { useAccionAdmin, useCargaAdmin } from '../../hooks/useCargaAdmin.js';
import { useConfirmar } from '../../hooks/useConfirmar.jsx';
import { useAbrirModal } from '../../hooks/useModalRuta.js';
import { formatDate, formatFechaHora, formatNumero } from '../../utils/formato.js';
import { BotonRefrescar, Cargando, ErrorCarga, INPUT_ADMIN, Panel } from '../../components/admin/ui.jsx';
import Paginacion from '../../components/admin/Paginacion.jsx';
import { Encabezado } from './AdminLayout.jsx';

export default function AdminReportesPage() {
  const { categorias, versionReportes, refrescarTodo } = useForo();
  const accion = useAccionAdmin();
  const confirmar = useConfirmar();
  const abrirModal = useAbrirModal();
  const [busqueda, setBusqueda] = useState('');
  const [filtros, setFiltros] = useState({ q: '', estado: '', categoriaId: '', pagina: 1 });

  useEffect(() => {
    const t = setTimeout(() => setFiltros((f) => (f.q === busqueda ? f : { ...f, q: busqueda, pagina: 1 })), 300);
    return () => clearTimeout(t);
  }, [busqueda]);

  // versionReportes: se recarga también tras cambios hechos en el modal de detalle.
  const carga = useCargaAdmin(() => listarReportesAdmin(filtros), [filtros, versionReportes]);
  const reportes = carga.datos || [];
  const total = carga.respuesta?.total ?? 0;
  const cambiar = (campo) => (e) => setFiltros((f) => ({ ...f, [campo]: e.target.value, pagina: 1 }));

  async function actualizarEstado(r, estado) {
    if (await accion(() => cambiarEstado(r.id, estado), 'Estado actualizado')) refrescarTodo();
  }

  async function eliminar(r) {
    const confirmado = await confirmar({
      titulo: `¿Eliminar el reporte «${r.titulo}» de ${r.autor}?`,
      mensaje: `Se borrarán también sus ${r.totalComentarios} comentarios y ${r.totalVotos} apoyos. Esta acción no se puede deshacer.`,
      textoConfirmar: 'Eliminar reporte',
      peligro: true
    });
    if (confirmado && (await accion(() => eliminarReporte(r.id), 'Reporte eliminado'))) refrescarTodo();
  }

  return (
    <>
      <Encabezado
        titulo="Reportes"
        descripcion="Modera las inconformidades publicadas: cambia su estado o elimina las que incumplan las normas."
        accion={<BotonRefrescar onClick={carga.recargar} />}
      />

      <Panel>
        <div className="flex flex-wrap gap-2 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
            <input type="search" placeholder="Buscar en título o descripción…" value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)} className={`${INPUT_ADMIN} w-full pl-8`} />
          </div>
          <select value={filtros.categoriaId} onChange={cambiar('categoriaId')} className={INPUT_ADMIN} aria-label="Filtrar por sector">
            <option value="">Todos los sectores</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          <select value={filtros.estado} onChange={cambiar('estado')} className={INPUT_ADMIN} aria-label="Filtrar por estado">
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="en_proceso">En proceso</option>
            <option value="resuelto">Resuelto</option>
          </select>
        </div>

        <p className="text-xs text-slate-500 mb-3">{formatNumero(total)} reporte{total === 1 ? '' : 's'}</p>

        {carga.estado === 'cargando' && <Cargando />}
        {carga.estado === 'error' && <ErrorCarga mensaje={carga.mensaje} onReintentar={carga.recargar} />}
        {carga.estado === 'ok' && (
          <div className="overflow-x-auto -mx-5">
            <table className="w-full text-xs text-left">
              <thead className="text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-2 font-semibold">Reporte</th>
                  <th className="px-3 py-2 font-semibold">Sector</th>
                  <th className="px-3 py-2 font-semibold">Estado</th>
                  <th className="px-3 py-2 font-semibold text-right">Apoyos</th>
                  <th className="px-3 py-2 font-semibold text-right">Coment.</th>
                  <th className="px-3 py-2 font-semibold">Fecha</th>
                  <th className="px-5 py-2 font-semibold text-right">Eliminar</th>
                </tr>
              </thead>
              <tbody>
                {reportes.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50/60">
                    <td className="px-5 py-2.5 max-w-xs">
                      <button onClick={() => abrirModal(`/reportes/${r.id}`)} className="font-semibold text-slate-800 hover:text-iush-teal text-left line-clamp-1">
                        {r.titulo}
                      </button>
                      <div className="text-slate-500 truncate">por {r.autor}{r.ubicacion ? ` · ${r.ubicacion}` : ''}</div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{r.categoria?.nombre}</td>
                    <td className="px-3 py-2.5">
                      <select value={r.estado} onChange={(e) => actualizarEstado(r, e.target.value)}
                        className="bg-transparent border border-slate-200 rounded px-1.5 py-1" aria-label={`Estado de ${r.titulo}`}>
                        <option value="pendiente">Pendiente</option>
                        <option value="en_proceso">En proceso</option>
                        <option value="resuelto">Resuelto</option>
                      </select>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.totalVotos}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{r.totalComentarios}</td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap" title={formatFechaHora(r.creadoEn)}>{formatDate(r.creadoEn)}</td>
                    <td className="px-5 py-2.5 text-right">
                      <button onClick={() => eliminar(r)} className="px-2 py-1 rounded text-slate-500 hover:text-rose-600 hover:bg-rose-50" title="Eliminar reporte">
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
                {!reportes.length && (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-400">No hay reportes con esos filtros.</td></tr>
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
