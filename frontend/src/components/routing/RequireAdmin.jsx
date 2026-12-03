import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

// Protege el panel: sin sesión pide login (y vuelve aquí); con sesión de estudiante, al foro.
// La API valida el rol de nuevo en cada petición; esto solo evita mostrar la página.
export default function RequireAdmin({ children }) {
  const { autenticado, user } = useAuth();
  const location = useLocation();

  if (!autenticado) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (user.rol !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return children;
}
