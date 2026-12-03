import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from './useToast.jsx';

/**
 * Carga datos del panel. `pedir` devuelve { status, json } (api/cliente.js).
 * - 401: la sesión expiró -> cierra sesión (RequireAdmin redirige al login).
 * - 403: ya no es admin -> mensaje.
 * Devuelve { estado: 'cargando' | 'ok' | 'error', datos, respuesta, mensaje, recargar }.
 */
export function useCargaAdmin(pedir, deps = []) {
  const { logout } = useAuth();
  const showToast = useToast();
  const [carga, setCarga] = useState({ estado: 'cargando', datos: null, respuesta: null, mensaje: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    setCarga((c) => ({ ...c, estado: c.datos ? 'ok' : 'cargando' }));
    pedir()
      .then(({ status, json }) => {
        if (!vigente) return;
        if (status === 401) {
          showToast('Tu sesión expiró. Inicia sesión de nuevo.', 'info');
          logout();
          return;
        }
        if (json.status === 'success') setCarga({ estado: 'ok', datos: json.data, respuesta: json, mensaje: null });
        else setCarga({ estado: 'error', datos: null, respuesta: json, mensaje: json.message || 'No se pudieron cargar los datos' });
      })
      .catch(() => vigente && setCarga({ estado: 'error', datos: null, respuesta: null, mensaje: 'Error al conectar con el servidor' }));
    return () => {
      vigente = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  return { ...carga, recargar };
}

/** Ejecuta una acción del panel mostrando el resultado en un toast. Devuelve true si salió bien. */
export function useAccionAdmin() {
  const showToast = useToast();
  return useCallback(
    async (accion, mensajeExito) => {
      try {
        const { json } = await accion();
        if (json.status === 'success') {
          showToast(mensajeExito || json.message, 'success');
          return true;
        }
        showToast(json.message || 'No se pudo completar la acción', 'error');
      } catch {
        showToast('Error de conexión', 'error');
      }
      return false;
    },
    [showToast]
  );
}
