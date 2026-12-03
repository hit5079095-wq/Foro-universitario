import { useState } from 'react';
import { formatNumero } from '../../utils/formato.js';

const DIA = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const etiquetaDia = (fecha) => DIA.format(new Date(`${fecha}T00:00:00Z`));

// Escala "redonda" para el eje: 1, 2, 5, 10, 20, 50...
function techo(max) {
  if (max <= 4) return 4;
  const base = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 5, 10].map((m) => m * base).find((v) => v >= max);
}

/**
 * Columnas de una sola serie por día. `datos`: [{ fecha: 'YYYY-MM-DD', valor }].
 * Tooltip al pasar el cursor (o con foco de teclado) y tabla equivalente desplegable.
 */
export default function ColumnChart({ datos, nombreSerie }) {
  const [activo, setActivo] = useState(null);
  const max = techo(Math.max(0, ...datos.map((d) => d.valor)));
  const total = datos.reduce((acc, d) => acc + d.valor, 0);
  const punto = activo !== null ? datos[activo] : null;

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2 text-xs text-slate-500">
        <span>
          Total del periodo: <strong className="text-slate-800 tabular-nums">{formatNumero(total)}</strong>
        </span>
        <span className="tabular-nums h-4">
          {punto && (
            <>
              {etiquetaDia(punto.fecha)} · <strong className="text-slate-800">{formatNumero(punto.valor)}</strong> {nombreSerie.toLowerCase()}
            </>
          )}
        </span>
      </div>

      <div className="relative h-44 pl-7" onMouseLeave={() => setActivo(null)}>
        {/* Rejilla recesiva y eje Y */}
        {[1, 0.5, 0].map((f) => (
          <div key={f} className="absolute left-7 right-0 border-t border-slate-100" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -left-7 -translate-y-1/2 w-6 text-right text-[10px] text-slate-400 tabular-nums">
              {Math.round(max * f)}
            </span>
          </div>
        ))}

        <div className="absolute inset-0 left-7 flex items-end gap-[2px]" role="img" aria-label={`${nombreSerie} por día, últimos ${datos.length} días`}>
          {datos.map((d, i) => (
            <button
              key={d.fecha}
              type="button"
              className="flex-1 h-full flex items-end group focus:outline-none"
              onMouseEnter={() => setActivo(i)}
              onFocus={() => setActivo(i)}
              onBlur={() => setActivo(null)}
              aria-label={`${etiquetaDia(d.fecha)}: ${d.valor} ${nombreSerie.toLowerCase()}`}
            >
              <span
                className={`w-full rounded-t-[4px] transition-colors ${activo === i ? 'bg-iush-navy' : 'bg-iush-teal group-focus-visible:bg-iush-navy'}`}
                style={{ height: d.valor > 0 ? `${Math.max(2, (d.valor / max) * 100)}%` : '0' }}
              ></span>
            </button>
          ))}
        </div>
      </div>

      {/* Eje X: algunas fechas para no saturar */}
      <div className="flex pl-7 mt-1.5 text-[10px] text-slate-400">
        {datos.map((d, i) => (
          <span key={d.fecha} className="flex-1 text-center whitespace-nowrap overflow-visible">
            {i % 7 === 0 || i === datos.length - 1 ? etiquetaDia(d.fecha) : ''}
          </span>
        ))}
      </div>

      <details className="mt-3 text-xs">
        <summary className="cursor-pointer text-slate-500 hover:text-iush-teal">Ver como tabla</summary>
        <div className="max-h-48 overflow-y-auto mt-2 border border-slate-100 rounded-lg">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 sticky top-0">
              <tr><th className="px-3 py-1.5 font-medium">Día</th><th className="px-3 py-1.5 font-medium text-right">{nombreSerie}</th></tr>
            </thead>
            <tbody>
              {datos.map((d) => (
                <tr key={d.fecha} className="border-t border-slate-100">
                  <td className="px-3 py-1">{etiquetaDia(d.fecha)}</td>
                  <td className="px-3 py-1 text-right tabular-nums">{d.valor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
