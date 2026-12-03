import { peticion } from './cliente.js';

// Anuncios vigentes: los globales y, si se indica, los del sector (categoría).
export const listarAnuncios = (categoriaId) =>
  peticion(`/api/anuncios${categoriaId ? `?categoriaId=${encodeURIComponent(categoriaId)}` : ''}`, { auth: false });
