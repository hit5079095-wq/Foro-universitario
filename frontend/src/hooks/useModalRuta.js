import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Abre un modal como ruta conservando la página de fondo. Si ya hay un modal abierto
 * (p. ej. login desde el detalle), se mantiene el fondo original.
 */
export function useAbrirModal() {
  const location = useLocation();
  const navigate = useNavigate();

  return useCallback(
    (ruta, estadoExtra = {}) => {
      const background = location.state?.background || location;
      navigate(ruta, { state: { ...estadoExtra, background } });
    },
    [location, navigate]
  );
}

/**
 * Cierra el modal actual: vuelve atrás si se abrió desde la app (hay fondo);
 * si se entró directo por URL, va al inicio.
 */
export function useCerrarModal() {
  const location = useLocation();
  const navigate = useNavigate();

  return useCallback(() => {
    if (location.state?.background) navigate(-1);
    else navigate('/', { replace: true });
  }, [location, navigate]);
}
