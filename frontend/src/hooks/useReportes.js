import { useEffect, useState } from 'react';
import { listarMisReportes, listarReportes } from '../api/reportes.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useForo } from '../context/ForoContext.jsx';

/**
 * Carga un listado de reportes y lo vuelve a pedir cuando cambian las dependencias,
 * la sesión (estado yaVote) o la versión global de reportes del ForoContext.
 * Descarta respuestas de peticiones anteriores que lleguen tarde.
 *
 * lista.tipo: 'inicial' | 'cargando' | 'ok' | 'error' | 'conexion'
 */
function useListado(pedir, dependencias) {
  const { token } = useAuth();
  const { versionReportes } = useForo();
  const [lista, setLista] = useState({ tipo: 'inicial' });

  useEffect(() => {
    let vigente = true;
    setLista((l) => (l.tipo === 'inicial' ? l : { tipo: 'cargando' }));

    pedir()
      .then(({ json }) => {
        if (!vigente) return;
        if (json.status === 'success') setLista({ tipo: 'ok', reportes: json.data || [] });
        else setLista({ tipo: 'error', mensaje: json.message || 'Error al obtener reportes' });
      })
      .catch((err) => {
        if (!vigente) return;
        console.error('Error cargando reportes:', err);
        setLista({ tipo: 'conexion' });
      });

    return () => {
      vigente = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, token, versionReportes]);

  return lista;
}

export function useReportes({ q, categoriaId, estado, orden }) {
  return useListado(() => listarReportes({ q, categoriaId, estado, orden }), [q, categoriaId, estado, orden]);
}

export function useMisReportes() {
  return useListado(() => listarMisReportes(), []);
}
