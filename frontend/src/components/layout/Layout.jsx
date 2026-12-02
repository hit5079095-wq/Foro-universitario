import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import TopBar from './TopBar.jsx';
import Header from './Header.jsx';
import Footer from './Footer.jsx';

// Estructura común de todas las páginas.
export default function Layout() {
  // Dentro de <Routes location={background}> esta es la ubicación de fondo: abrir un
  // modal no cambia el pathname, así que solo se sube al cambiar de página.
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <TopBar />
      <Header />
      <Outlet />
      <Footer />
    </div>
  );
}
