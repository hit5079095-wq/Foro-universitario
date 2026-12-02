import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useCategorias } from '../hooks/useCategorias.js';
import { useEstadisticas } from '../hooks/useEstadisticas.js';

// Datos compartidos entre páginas y modales: categorías, métricas y una "versión"
// de los listados de reportes que, al incrementarse, hace que se vuelvan a pedir.
const ForoContext = createContext(null);

export function ForoProvider({ children }) {
  const { categorias, loadCategories } = useCategorias();
  const { metricas, loadStatistics } = useEstadisticas();
  const [versionReportes, setVersionReportes] = useState(0);

  useEffect(() => {
    loadCategories();
    loadStatistics();
  }, [loadCategories, loadStatistics]);

  const recargarReportes = useCallback(() => setVersionReportes((v) => v + 1), []);

  // Tras votar, publicar o cambiar estado: listados + métricas.
  const refrescarTodo = useCallback(() => {
    recargarReportes();
    loadStatistics();
  }, [recargarReportes, loadStatistics]);

  const value = useMemo(
    () => ({ categorias, metricas, versionReportes, recargarReportes, refrescarTodo }),
    [categorias, metricas, versionReportes, recargarReportes, refrescarTodo]
  );

  return <ForoContext.Provider value={value}>{children}</ForoContext.Provider>;
}

export function useForo() {
  return useContext(ForoContext);
}
