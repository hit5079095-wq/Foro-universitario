import { useForo } from '../context/ForoContext.jsx';
import { useToast } from '../hooks/useToast.jsx';
import { useFiltros } from '../hooks/useFiltros.js';
import { useReportes } from '../hooks/useReportes.js';
import { useAccionesReporte } from '../hooks/useAccionesReporte.js';
import Hero from '../components/layout/Hero.jsx';
import FiltrosBar from '../components/reportes/FiltrosBar.jsx';
import ReportList from '../components/reportes/ReportList.jsx';
import Sidebar from '../components/sidebar/Sidebar.jsx';
import AnunciosBanner from '../components/anuncios/AnunciosBanner.jsx';

// Página principal: listado de inconformidades con filtros en la URL.
export default function FeedPage() {
  const { metricas, refrescarTodo } = useForo();
  const showToast = useToast();
  const { filtros, actualizarFiltros } = useFiltros();
  const lista = useReportes(filtros);
  const acciones = useAccionesReporte();

  function handleRefrescar() {
    refrescarTodo();
    showToast('Inconformidades actualizadas', 'info');
  }

  return (
    <>
      <Hero metricas={metricas} onNuevoReporte={acciones.nuevoReporte} />

      {/* MAIN CONTENT / FEED SECTION */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8" id="feedSection">
        <AnunciosBanner categoriaId={filtros.categoriaId} />
        <FiltrosBar
          orden={filtros.orden}
          onOrden={(orden) => actualizarFiltros({ orden })}
          estado={filtros.estado}
          onEstado={(estado) => actualizarFiltros({ estado })}
          onRefrescar={handleRefrescar}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <ReportList
            lista={lista}
            isAdmin={acciones.isAdmin}
            onVotar={acciones.votar}
            onAbrirDetalle={acciones.abrirDetalle}
            onCambiarEstado={acciones.cambiarEstado}
            onNuevoReporte={acciones.nuevoReporte}
          />
          <Sidebar />
        </div>
      </main>
    </>
  );
}
