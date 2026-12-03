import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ConfirmarContext = createContext(null);

/**
 * Reemplazo de window.confirm con el estilo del sitio.
 * Uso: const confirmar = useConfirmar();
 *      if (await confirmar({ titulo, mensaje, textoConfirmar, peligro: true })) { ... }
 * Devuelve una Promise<boolean>.
 */
export function ConfirmarProvider({ children }) {
  const [dialogo, setDialogo] = useState(null);
  const resolverRef = useRef(null);

  const confirmar = useCallback(
    (opciones) =>
      new Promise((resolve) => {
        resolverRef.current?.(false);
        resolverRef.current = resolve;
        setDialogo(opciones);
      }),
    []
  );

  const responder = useCallback((valor) => {
    resolverRef.current?.(valor);
    resolverRef.current = null;
    setDialogo(null);
  }, []);

  return (
    <ConfirmarContext.Provider value={confirmar}>
      {children}
      {dialogo && <DialogoConfirmar {...dialogo} onResponder={responder} />}
    </ConfirmarContext.Provider>
  );
}

function DialogoConfirmar({ titulo, mensaje, textoConfirmar = 'Confirmar', textoCancelar = 'Cancelar', peligro = false, onResponder }) {
  const cancelarRef = useRef(null);

  // Foco en "Cancelar" (la opción segura) y Escape para cerrar.
  useEffect(() => {
    cancelarRef.current?.focus();
    const alPresionar = (e) => {
      if (e.key === 'Escape') onResponder(false);
    };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [onResponder]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onResponder(false)}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmarTitulo"
        aria-describedby={mensaje ? 'confirmarMensaje' : undefined}
        className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="p-6 text-center">
          <div
            className={`w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center text-lg ${
              peligro ? 'bg-rose-50 text-rose-600' : 'bg-sky-50 text-iush-teal'
            }`}
          >
            <i className={peligro ? 'fa-solid fa-triangle-exclamation' : 'fa-solid fa-circle-question'}></i>
          </div>
          <h2 id="confirmarTitulo" className="font-display text-lg font-bold text-slate-900">{titulo}</h2>
          {mensaje && (
            <p id="confirmarMensaje" className="text-xs text-slate-500 mt-2 leading-relaxed whitespace-pre-line">{mensaje}</p>
          )}
        </div>
        <div className="flex gap-2 px-6 pb-6">
          <button
            ref={cancelarRef}
            type="button"
            onClick={() => onResponder(false)}
            className="flex-1 border border-slate-300 hover:border-iush-navy text-slate-700 hover:text-iush-navy font-semibold py-2.5 rounded-lg text-xs transition-colors"
          >
            {textoCancelar}
          </button>
          <button
            type="button"
            onClick={() => onResponder(true)}
            className={`flex-1 text-white font-bold py-2.5 rounded-lg text-xs transition-colors shadow-xs ${
              peligro ? 'bg-rose-600 hover:bg-rose-700' : 'bg-iush-teal hover:bg-iush-teal-hover'
            }`}
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}

export function useConfirmar() {
  return useContext(ConfirmarContext);
}
