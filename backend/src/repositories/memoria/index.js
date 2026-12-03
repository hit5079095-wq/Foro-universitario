import categoria from './categoria.repository.js';
import usuario from './usuario.repository.js';
import reporte from './reporte.repository.js';
import comentario from './comentario.repository.js';
import voto from './voto.repository.js';
import historialEstado from './historialEstado.repository.js';
import estadisticas from './estadisticas.repository.js';
import anuncio from './anuncio.repository.js';
import metricas from './metricas.repository.js';

// Repositorios en memoria con las mismas interfaces que los de Prisma.
export default {
    categoria,
    usuario,
    reporte,
    comentario,
    voto,
    historialEstado,
    estadisticas,
    anuncio,
    metricas
};
