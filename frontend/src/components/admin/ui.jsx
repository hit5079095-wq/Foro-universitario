// Piezas visuales compartidas por las páginas del panel de administración.

export function Panel({ titulo, subtitulo, accion, children, className = '' }) {
  return (
    <section className={`bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 ${className}`}>
      {(titulo || accion) && (
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            {titulo && <h2 className="font-display font-bold text-slate-900 text-base">{titulo}</h2>}
            {subtitulo && <p className="text-xs text-slate-500 mt-0.5">{subtitulo}</p>}
          </div>
          {accion}
        </div>
      )}
      {children}
    </section>
  );
}

// Cifra destacada con etiqueta y detalle opcional.
export function StatTile({ etiqueta, valor, detalle, icono }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {icono && <i className={`${icono} text-iush-teal`}></i>}
        <span>{etiqueta}</span>
      </div>
      <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-1">{valor}</div>
      {detalle && <div className="text-xs text-slate-500 mt-0.5">{detalle}</div>}
    </div>
  );
}

export function Cargando() {
  return (
    <div className="py-16 text-center text-slate-400 text-sm">
      <i className="fa-solid fa-circle-notch fa-spin mr-2"></i>Cargando…
    </div>
  );
}

export function ErrorCarga({ mensaje, onReintentar }) {
  return (
    <div className="py-10 text-center">
      <p className="text-sm text-rose-600 mb-3">
        <i className="fa-solid fa-circle-exclamation mr-1.5"></i>{mensaje}
      </p>
      <button onClick={onReintentar} className="text-xs font-semibold text-iush-teal hover:underline">Reintentar</button>
    </div>
  );
}

export function BotonRefrescar({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="text-xs font-semibold text-slate-600 hover:text-iush-teal border border-slate-200 hover:border-iush-teal rounded-full px-3 py-1.5 flex items-center gap-1.5 transition-colors"
    >
      <i className="fa-solid fa-arrows-rotate"></i>
      <span>Actualizar</span>
    </button>
  );
}

// Barra de progreso para porcentajes (0-100).
export function Medidor({ valor, etiqueta }) {
  const ancho = Math.max(0, Math.min(100, valor || 0));
  return (
    <div role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={ancho} aria-label={etiqueta}>
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full rounded-full bg-iush-teal transition-all" style={{ width: `${ancho}%` }}></div>
      </div>
    </div>
  );
}

export const INPUT_ADMIN =
  'bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-iush-teal focus:outline-none';
