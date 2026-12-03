// Apariencia de cada tipo de anuncio (icono + etiqueta: el color nunca va solo).
export const ESTILO_ANUNCIO = {
  info: { etiqueta: 'Información', icono: 'fa-solid fa-circle-info', clase: 'bg-sky-50 border-sky-200 text-sky-900', acento: 'text-sky-600' },
  aviso: { etiqueta: 'Aviso', icono: 'fa-solid fa-triangle-exclamation', clase: 'bg-amber-50 border-amber-200 text-amber-900', acento: 'text-amber-600' },
  urgente: { etiqueta: 'Urgente', icono: 'fa-solid fa-bullhorn', clase: 'bg-rose-50 border-rose-200 text-rose-900', acento: 'text-rose-600' }
};

export const estiloAnuncio = (tipo) => ESTILO_ANUNCIO[tipo] || ESTILO_ANUNCIO.info;
