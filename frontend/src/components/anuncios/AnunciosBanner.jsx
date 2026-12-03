import { useEffect, useState } from 'react';
import { listarAnuncios } from '../../api/anuncios.js';
import { estiloAnuncio } from './estilos.js';

const CLAVE_OCULTOS = 'foro_iush_anuncios_ocultos';

function leerOcultos() {
  try {
    const valor = JSON.parse(localStorage.getItem(CLAVE_OCULTOS) || '[]');
    return Array.isArray(valor) ? valor : [];
  } catch {
    return [];
  }
}

// Anuncios del panel en el feed: los globales siempre y los del sector filtrado.
export default function AnunciosBanner({ categoriaId }) {
  const [anuncios, setAnuncios] = useState([]);
  const [ocultos, setOcultos] = useState(leerOcultos);

  useEffect(() => {
    let vigente = true;
    listarAnuncios(categoriaId)
      .then(({ json }) => vigente && json.status === 'success' && setAnuncios(json.data))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [categoriaId]);

  function ocultar(id) {
    const nuevos = [...ocultos, id].slice(-100);
    setOcultos(nuevos);
    localStorage.setItem(CLAVE_OCULTOS, JSON.stringify(nuevos));
  }

  const visibles = anuncios.filter((a) => !ocultos.includes(a.id));
  if (!visibles.length) return null;

  return (
    <div className="space-y-2 mb-6" aria-label="Anuncios">
      {visibles.map((a) => {
        const e = estiloAnuncio(a.tipo);
        return (
          <div key={a.id} role={a.tipo === 'urgente' ? 'alert' : 'status'} className={`flex gap-3 items-start border rounded-xl px-4 py-3 ${e.clase}`}>
            <i className={`${e.icono} ${e.acento} mt-0.5`}></i>
            <div className="flex-1 min-w-0 text-xs">
              <div className="flex flex-wrap items-center gap-x-2">
                <strong className="text-sm">{a.titulo}</strong>
                <span className="opacity-70">{e.etiqueta} · {a.categoria ? a.categoria.nombre : 'Toda la comunidad'}</span>
              </div>
              <p className="mt-0.5 whitespace-pre-line">{a.contenido}</p>
            </div>
            <button onClick={() => ocultar(a.id)} className="opacity-60 hover:opacity-100 text-xs" title="Ocultar anuncio" aria-label={`Ocultar anuncio ${a.titulo}`}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        );
      })}
    </div>
  );
}
