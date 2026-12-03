import { startTransition, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Cierra sesión y, si se está en una página privada, vuelve al inicio.
export function useCerrarSesion() {
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  return useCallback(() => {
    const paginaPrivada = location.pathname === '/perfil' || location.pathname.startsWith('/admin');
    if (!paginaPrivada) {
      logout();
      return;
    }
    // React Router aplica la navegación en una transición; si el logout fuera urgente,
    // RequireAuth/RequireAdmin verían la página privada sin sesión y redirigiría a /login. Juntos, se aplican a la vez.
    startTransition(() => {
      navigate('/', { replace: true });
      logout();
    });
  }, [logout, location.pathname, navigate]);
}
