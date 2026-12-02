import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export const ORDEN_DEFECTO = 'mas_apoyados';
const ORDENES_VALIDOS = ['mas_apoyados', 'recientes', 'mas_comentados'];
const ESTADOS_VALIDOS = ['pendiente', 'en_proceso', 'resuelto'];

// Clave del filtro en la app -> nombre del query param en la URL
const PARAMS = { q: 'q', categoriaId: 'categoria', estado: 'estado', orden: 'orden' };

/**
 * Filtros del feed guardados en la URL (/?q=...&categoria=3&estado=pendiente&orden=recientes).
 * Los valores inválidos se ignoran y se usan los predeterminados.
 */
export function useFiltros() {
  const location = useLocation();
  const navigate = useNavigate();

  const filtros = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const orden = params.get('orden');
    const estado = params.get('estado');
    const categoria = params.get('categoria');
    return {
      q: params.get('q') || '',
      categoriaId: categoria && /^[1-9]\d*$/.test(categoria) ? categoria : '',
      estado: ESTADOS_VALIDOS.includes(estado) ? estado : '',
      orden: ORDENES_VALIDOS.includes(orden) ? orden : ORDEN_DEFECTO,
    };
  }, [location.search]);

  // Aplica cambios y navega al feed. Desde otra página se parte de filtros vacíos.
  const actualizarFiltros = useCallback(
    (cambios, { replace = false } = {}) => {
      const enFeed = location.pathname === '/';
      const params = new URLSearchParams(enFeed ? location.search : '');
      for (const [clave, valor] of Object.entries(cambios)) {
        const nombre = PARAMS[clave];
        const limpio = typeof valor === 'string' ? valor.trim() : valor;
        if (!limpio || (clave === 'orden' && limpio === ORDEN_DEFECTO)) params.delete(nombre);
        else params.set(nombre, limpio);
      }
      const search = params.toString();
      navigate({ pathname: '/', search: search ? `?${search}` : '' }, { replace: replace && enFeed });
    },
    [location.pathname, location.search, navigate]
  );

  return { filtros, actualizarFiltros };
}
