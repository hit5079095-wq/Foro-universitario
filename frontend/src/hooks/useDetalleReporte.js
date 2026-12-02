import { useCallback, useEffect, useState } from 'react';
import { obtenerHistorial, obtenerReporte } from '../api/reportes.js';
import { useAuth } from '../context/AuthContext.jsx';

const INICIAL = {
  estado: 'cargando', // 'cargando' | 'ok' | 'no_encontrado' | 'error'
  reporte: null,
  historial: [],
  comentarios: null, // null => "Cargando comentarios..."
};

// Carga el detalle (reporte + historial) del id de la URL. `recargar` lo vuelve a pedir
// sin mostrar de nuevo el estado de carga (p. ej. tras comentar).
export function useDetalleReporte(reporteId) {
  const { token } = useAuth();
  const [detalle, setDetalle] = useState(INICIAL);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    setDetalle(INICIAL);
  }, [reporteId]);

  useEffect(() => {
    let vigente = true;

    Promise.all([obtenerReporte(reporteId), obtenerHistorial(reporteId)])
      .then(([reportRes, histRes]) => {
        if (!vigente) return;
        const reportJson = reportRes.json;
        const histJson = histRes.json;

        if (reportJson.status === 'success' && reportJson.data) {
          const r = reportJson.data;
          setDetalle({
            estado: 'ok',
            reporte: r,
            historial: histJson.status === 'success' && Array.isArray(histJson.data) ? histJson.data : [],
            comentarios: r.comentarios || [],
          });
        } else {
          const noEncontrado = reportRes.status === 404 || reportRes.status === 400;
          setDetalle({ ...INICIAL, estado: noEncontrado ? 'no_encontrado' : 'error' });
        }
      })
      .catch((err) => {
        if (!vigente) return;
        console.error('Error abriendo detalles:', err);
        setDetalle({ ...INICIAL, estado: 'error' });
      });

    return () => {
      vigente = false;
    };
  }, [reporteId, token, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  return { detalle, recargar };
}
