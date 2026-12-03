import { useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerMetricas } from '../../api/admin.js';
import { useCargaAdmin } from '../../hooks/useCargaAdmin.js';
import { formatFechaHora, formatNumero } from '../../utils/formato.js';
import { BotonRefrescar, Cargando, ErrorCarga, Panel, StatTile } from '../../components/admin/ui.jsx';
import ColumnChart from '../../components/admin/ColumnChart.jsx';
import StatusBadge from '../../components/reportes/StatusBadge.jsx';
import { Encabezado } from './AdminLayout.jsx';

const SERIES = [
  { clave: 'reportes', nombre: 'Reportes' },
  { clave: 'registros', nombre: 'Registros' },
  { clave: 'comentarios', nombre: 'Comentarios' },
  { clave: 'votos', nombre: 'Apoyos' }
];

export default function AdminResumenPage() {
  const carga = useCargaAdmin(obtenerMetricas);
  const [serie, setSerie] = useState('reportes');

  const encabezado = (
    <Encabezado
      titulo="Resumen general"
      descripcion="Cuentas registradas, actividad y uso de la plataforma."
      accion={<BotonRefrescar onClick={carga.recargar} />}
    />
  );
  if (carga.estado === 'cargando') return <>{encabezado}<Cargando /></>;
  if (carga.estado === 'error') return <>{encabezado}<ErrorCarga mensaje={carga.mensaje} onReintentar={carga.recargar} /></>;

  const { usuarios, contenido, recomendadas, serieDiaria, generadoEn } = carga.datos;
  const { actividad } = recomendadas;
  const seleccion = SERIES.find((s) => s.clave === serie);

  return (
    <>
      {encabezado}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatTile icono="fa-solid fa-users" etiqueta="Cuentas" valor={formatNumero(usuarios.total)}
          detalle={`${usuarios.estudiantes} estudiantes · ${usuarios.admins} admins`} />
        <StatTile icono="fa-solid fa-signal" etiqueta="Activos hoy" valor={formatNumero(actividad.dau)}
          detalle={`${actividad.wau} en 7 días · ${actividad.mau} en 30 días`} />
        <StatTile icono="fa-solid fa-user-plus" etiqueta="Nuevas cuentas" valor={formatNumero(usuarios.nuevos30d)}
          detalle={`últimos 30 días (${usuarios.nuevos7d} esta semana)`} />
        <StatTile icono="fa-solid fa-user-slash" etiqueta="Suspendidas" valor={formatNumero(usuarios.suspendidos)}
          detalle={`${usuarios.nuncaIngresaron} nunca han ingresado`} />
        <StatTile icono="fa-solid fa-flag" etiqueta="Reportes" valor={formatNumero(contenido.reportes)} />
        <StatTile icono="fa-solid fa-comments" etiqueta="Comentarios" valor={formatNumero(contenido.comentarios)} />
        <StatTile icono="fa-solid fa-thumbs-up" etiqueta="Apoyos" valor={formatNumero(contenido.votos)} />
        <StatTile icono="fa-solid fa-circle-check" etiqueta="Resueltos" valor={`${recomendadas.resolucion.tasa}%`}
          detalle={`${recomendadas.resolucion.resueltos} de ${recomendadas.resolucion.total} reportes`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel
          className="lg:col-span-2"
          titulo="Actividad diaria"
          subtitulo="Últimos 30 días"
          accion={
            <div className="flex flex-wrap gap-1" role="tablist" aria-label="Serie a mostrar">
              {SERIES.map((s) => (
                <button
                  key={s.clave}
                  role="tab"
                  aria-selected={serie === s.clave}
                  onClick={() => setSerie(s.clave)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${
                    serie === s.clave ? 'bg-iush-navy border-iush-navy text-white' : 'border-slate-200 text-slate-600 hover:border-iush-teal'
                  }`}
                >
                  {s.nombre}
                </button>
              ))}
            </div>
          }
        >
          <ColumnChart nombreSerie={seleccion.nombre} datos={serieDiaria.map((d) => ({ fecha: d.fecha, valor: d[serie] }))} />
        </Panel>

        <Panel titulo="Reportes por estado" accion={<Link to="/admin/reportes" className="text-xs text-iush-teal hover:underline">Gestionar</Link>}>
          <ul className="space-y-3">
            {contenido.porEstado.map(({ estado, cantidad }) => (
              <li key={estado} className="flex items-center justify-between">
                <StatusBadge estado={estado} />
                <span className="font-display font-bold text-slate-900 tabular-nums">{formatNumero(cantidad)}</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-slate-400 mt-6">Actualizado: {formatFechaHora(generadoEn)}</p>
        </Panel>
      </div>
    </>
  );
}
