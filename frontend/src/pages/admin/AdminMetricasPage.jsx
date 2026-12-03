import { obtenerMetricas } from '../../api/admin.js';
import { useCargaAdmin } from '../../hooks/useCargaAdmin.js';
import { formatDuracion, formatNumero } from '../../utils/formato.js';
import { BotonRefrescar, Cargando, ErrorCarga, Medidor, Panel } from '../../components/admin/ui.jsx';
import { Encabezado } from './AdminLayout.jsx';

function Cifra({ valor, etiqueta }) {
  return (
    <div>
      <div className="font-display text-2xl font-bold text-slate-900 tabular-nums">{valor}</div>
      <div className="text-[11px] text-slate-500 uppercase tracking-wider font-medium">{etiqueta}</div>
    </div>
  );
}

function PorQue({ children }) {
  return (
    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg p-3 mt-4 leading-relaxed">
      <i className="fa-regular fa-lightbulb text-iush-teal mr-1.5"></i>
      {children}
    </p>
  );
}

// Las 4 métricas recomendadas para un foro de inconformidades universitario.
export default function AdminMetricasPage() {
  const carga = useCargaAdmin(obtenerMetricas);

  const encabezado = (
    <Encabezado
      titulo="Métricas clave"
      descripcion="Cuatro indicadores elegidos para este foro: ¿la usan?, ¿participan?, ¿se resuelven los problemas? y ¿dónde está el problema?"
      accion={<BotonRefrescar onClick={carga.recargar} />}
    />
  );
  if (carga.estado === 'cargando') return <>{encabezado}<Cargando /></>;
  if (carga.estado === 'error') return <>{encabezado}<ErrorCarga mensaje={carga.mensaje} onReintentar={carga.recargar} /></>;

  const { actividad, participacion, resolucion, sectores } = carga.datos.recomendadas;
  const maxAbiertos = Math.max(1, ...sectores.map((s) => s.pendientes + s.enProceso));

  return (
    <>
      {encabezado}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel titulo="1. Usuarios activos y retención" subtitulo="Personas distintas que usaron la plataforma">
          <div className="grid grid-cols-4 gap-3">
            <Cifra valor={formatNumero(actividad.dau)} etiqueta="Hoy (DAU)" />
            <Cifra valor={formatNumero(actividad.wau)} etiqueta="7 días" />
            <Cifra valor={formatNumero(actividad.mau)} etiqueta="30 días (MAU)" />
            <Cifra valor={`${actividad.stickiness}%`} etiqueta="DAU / MAU" />
          </div>
          <PorQue>
            Responde «¿cuántas personas usan mi app?» de verdad: una cuenta registrada no es un usuario.
            DAU/MAU indica cuántos vuelven: por encima de ~20 % la plataforma es parte de la rutina del campus.
          </PorQue>
        </Panel>

        <Panel titulo="2. Tasa de participación" subtitulo="Usuarios que reportaron, comentaron o apoyaron (30 días)">
          <div className="flex items-end justify-between mb-2">
            <Cifra valor={`${participacion.tasaSobreActivos}%`} etiqueta="de los activos participa" />
            <span className="text-xs text-slate-500 tabular-nums">
              {participacion.participantes30d} de {actividad.mau} activos
            </span>
          </div>
          <Medidor valor={participacion.tasaSobreActivos} etiqueta="Participación sobre activos" />
          <p className="text-xs text-slate-500 mt-2">{participacion.tasaSobreRegistrados}% sobre el total de cuentas registradas.</p>
          <PorQue>
            Un foro vive de la voz de los estudiantes. Si mucha gente entra pero pocos reportan o apoyan,
            hay fricción (formulario largo, miedo a exponerse) o falta confianza en que sirva.
          </PorQue>
        </Panel>

        <Panel titulo="3. Resolución de reportes" subtitulo="La métrica que mide si el foro cumple su propósito">
          <div className="grid grid-cols-3 gap-3 mb-3">
            <Cifra valor={`${resolucion.tasa}%`} etiqueta="Resueltos" />
            <Cifra valor={formatDuracion(resolucion.horasMediana)} etiqueta="Tiempo mediano" />
            <Cifra valor={formatNumero(resolucion.sinResolverMas7d)} etiqueta="Abiertos +7 días" />
          </div>
          <Medidor valor={resolucion.tasa} etiqueta="Tasa de resolución" />
          <p className="text-xs text-slate-500 mt-2">
            {resolucion.resueltos} de {resolucion.total} reportes · tiempo medio {formatDuracion(resolucion.horasMedia)}
          </p>
          <PorQue>
            Si los reportes no se resuelven, los estudiantes dejan de reportar. Vigila sobre todo la mediana y los
            casos abiertos por más de una semana: son los que generan la sensación de «nadie hace nada».
          </PorQue>
        </Panel>

        <Panel titulo="4. Sectores con más problemas abiertos" subtitulo="Pendientes + en proceso por categoría, con sus apoyos">
          <ul className="space-y-2.5">
            {sectores.map((s) => {
              const abiertos = s.pendientes + s.enProceso;
              return (
                <li key={s.id} className="text-xs">
                  <div className="flex justify-between gap-2 mb-1">
                    <span className="text-slate-700 truncate">{s.nombre}</span>
                    <span className="text-slate-500 tabular-nums shrink-0">
                      <strong className="text-slate-800">{abiertos}</strong> abiertos · {s.apoyos} apoyos · {s.total} total
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-iush-teal" style={{ width: `${(abiertos / maxAbiertos) * 100}%` }}></div>
                  </div>
                </li>
              );
            })}
          </ul>
          <PorQue>
            Convierte el foro en una herramienta de decisión para la institución: muestra dónde invertir primero.
            Los apoyos indican cuántas personas sufren el mismo problema, no solo cuántos lo reportaron.
          </PorQue>
        </Panel>
      </div>
    </>
  );
}
