import categoria from './categoria.repository.js';
import usuario from './usuario.repository.js';
import reporte from './reporte.repository.js';
import comentario from './comentario.repository.js';
import voto from './voto.repository.js';
import historialEstado from './historialEstado.repository.js';
import estadisticas from './estadisticas.repository.js';
import anuncio from './anuncio.repository.js';
import metricas from './metricas.repository.js';

// Repositorios respaldados por Prisma; cada fábrica recibe el PrismaClient.
export default (prisma) => ({
    categoria: categoria(prisma),
    usuario: usuario(prisma),
    reporte: reporte(prisma),
    comentario: comentario(prisma),
    voto: voto(prisma),
    historialEstado: historialEstado(prisma),
    estadisticas: estadisticas(prisma),
    anuncio: anuncio(prisma),
    metricas: metricas(prisma)
});
