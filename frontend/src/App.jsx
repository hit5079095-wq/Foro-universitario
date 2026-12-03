import { Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import RequireAuth from './components/routing/RequireAuth.jsx';
import FeedPage from './pages/FeedPage.jsx';
import PerfilPage from './pages/PerfilPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import AuthModal from './components/modals/AuthModal.jsx';
import NewReportModal from './components/modals/NewReportModal.jsx';
import DetailModal from './components/modals/DetailModal.jsx';
import RequireAdmin from './components/routing/RequireAdmin.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminResumenPage from './pages/admin/AdminResumenPage.jsx';
import AdminMetricasPage from './pages/admin/AdminMetricasPage.jsx';
import AdminUsuariosPage from './pages/admin/AdminUsuariosPage.jsx';
import AdminReportesPage from './pages/admin/AdminReportesPage.jsx';
import AdminAnunciosPage from './pages/admin/AdminAnunciosPage.jsx';

/**
 * Rutas con "modales con URL":
 * - Al abrir un modal desde la app se guarda la ubicación de fondo en `state.background`,
 *   así la página de debajo (feed o perfil) sigue montada y Atrás cierra el modal.
 * - Si se entra directo a la URL de un modal (sin fondo), se pinta el feed debajo.
 */
export default function App() {
  const location = useLocation();
  const background = location.state?.background;

  return (
    <>
      <Routes location={background || location}>
        <Route element={<Layout />}>
          <Route index element={<FeedPage />} />
          <Route path="login" element={<FeedPage />} />
          <Route path="registro" element={<FeedPage />} />
          <Route path="reportes/nuevo" element={<FeedPage />} />
          <Route path="reportes/:id" element={<FeedPage />} />
          <Route
            path="perfil"
            element={
              <RequireAuth>
                <PerfilPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Panel de administración: página aparte, con su propio layout */}
        <Route
          path="admin"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<AdminResumenPage />} />
          <Route path="metricas" element={<AdminMetricasPage />} />
          <Route path="usuarios" element={<AdminUsuariosPage />} />
          <Route path="reportes" element={<AdminReportesPage />} />
          <Route path="anuncios" element={<AdminAnunciosPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>

      {/* Capa de modales: siempre según la URL real */}
      <Routes>
        {/* Ruta "layout": login y registro comparten una sola instancia del modal (pestañas) */}
        <Route element={<AuthModal />}>
          <Route path="/login" element={null} />
          <Route path="/registro" element={null} />
        </Route>
        <Route
          path="/reportes/nuevo"
          element={
            <RequireAuth>
              <NewReportModal />
            </RequireAuth>
          }
        />
        <Route path="/reportes/:id" element={<DetailModal />} />
        <Route path="*" element={null} />
      </Routes>
    </>
  );
}
