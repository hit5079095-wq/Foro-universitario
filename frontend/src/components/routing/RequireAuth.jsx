import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

// Protege una ruta: sin sesión redirige a /login y, tras iniciar sesión, vuelve a `from`.
export default function RequireAuth({ children }) {
  const { autenticado } = useAuth();
  const location = useLocation();

  if (!autenticado) {
    return <Navigate to="/login" replace state={{ background: location.state?.background, from: location }} />;
  }
  return children;
}
