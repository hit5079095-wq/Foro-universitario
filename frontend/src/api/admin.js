import { peticion } from './cliente.js';

const query = (params) => {
  const qs = new URLSearchParams();
  for (const [clave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') qs.append(clave, String(valor).trim());
  }
  const texto = qs.toString();
  return texto ? `?${texto}` : '';
};

export const obtenerMetricas = () => peticion('/api/admin/metricas');

// Usuarios (la API nunca devuelve contraseñas ni hashes).
export const listarUsuariosAdmin = ({ q, rol, estado, pagina }) =>
  peticion(`/api/admin/usuarios${query({ q, rol, estado, pagina, limite: 20 })}`);
export const cambiarEstadoUsuario = (id, activo) =>
  peticion(`/api/admin/usuarios/${id}/estado`, { method: 'PATCH', body: { activo } });
export const cambiarRolUsuario = (id, rol) =>
  peticion(`/api/usuarios/${id}/rol`, { method: 'PATCH', body: { rol } });
export const eliminarUsuario = (id) => peticion(`/api/admin/usuarios/${id}`, { method: 'DELETE' });

// Reportes (moderación).
export const listarReportesAdmin = ({ q, estado, categoriaId, pagina }) =>
  peticion(`/api/reportes${query({ q, estado, categoriaId, pagina, limite: 20, orden: 'recientes' })}`);
export const eliminarReporte = (id) => peticion(`/api/reportes/${id}`, { method: 'DELETE' });

// Anuncios.
export const listarAnunciosAdmin = () => peticion('/api/admin/anuncios');
export const crearAnuncio = (datos) => peticion('/api/admin/anuncios', { method: 'POST', body: datos });
export const cambiarEstadoAnuncio = (id, activo) =>
  peticion(`/api/admin/anuncios/${id}/estado`, { method: 'PATCH', body: { activo } });
export const eliminarAnuncio = (id) => peticion(`/api/admin/anuncios/${id}`, { method: 'DELETE' });
