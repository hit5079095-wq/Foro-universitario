// Paginación para respuestas paginadas de la API ({ pagina, totalPaginas }).
export default function Paginacion({ respuesta, onPagina }) {
  if (!respuesta || !respuesta.totalPaginas || respuesta.totalPaginas <= 1) return null;
  const { pagina, totalPaginas } = respuesta;
  const boton = 'px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:border-iush-teal disabled:opacity-40 disabled:pointer-events-none';
  return (
    <div className="flex items-center justify-end gap-2 mt-4">
      <button className={boton} disabled={pagina <= 1} onClick={() => onPagina(pagina - 1)}>Anterior</button>
      <span className="text-xs text-slate-500 tabular-nums">Página {pagina} de {totalPaginas}</span>
      <button className={boton} disabled={pagina >= totalPaginas} onClick={() => onPagina(pagina + 1)}>Siguiente</button>
    </div>
  );
}
