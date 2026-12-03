import { obtenerStore } from '../../database/memoria/store.js';

export default {
    async obtenerDatos({ desde }) {
        const store = obtenerStore();
        const reciente = (x) => new Date(x.creadoEn) >= desde;
        return {
            usuarios: store.usuarios.map(({ id, rol, activo, creadoEn, ultimoAcceso }) => ({ id, rol, activo, creadoEn, ultimoAcceso })),
            reportes: store.reportes.map(({ id, usuarioId, categoriaId, estado, creadoEn }) => ({
                id, usuarioId, categoriaId, estado, creadoEn,
                totalVotos: store.votos.filter((v) => v.reporteId === id).length
            })),
            comentarios: store.comentarios.filter(reciente).map(({ usuarioId, creadoEn }) => ({ usuarioId, creadoEn })),
            votos: store.votos.filter(reciente).map(({ usuarioId, creadoEn }) => ({ usuarioId, creadoEn })),
            totalComentarios: store.comentarios.length,
            totalVotos: store.votos.length,
            resoluciones: store.historialEstados
                .filter((h) => h.estadoNuevo === 'resuelto')
                .sort((a, b) => new Date(a.creadoEn) - new Date(b.creadoEn))
                .map(({ reporteId, creadoEn }) => ({ reporteId, creadoEn })),
            categorias: [...store.categorias].sort((a, b) => a.id - b.id).map(({ id, nombre }) => ({ id, nombre }))
        };
    }
};
