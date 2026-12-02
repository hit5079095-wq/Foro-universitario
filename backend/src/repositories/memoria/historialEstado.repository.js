import { obtenerStore } from '../../database/memoria/store.js';
import { autor, comparar } from './comun.js';

export default {
    async listarPorReporte(reporteId) {
        return obtenerStore().historialEstados
            .filter((h) => h.reporteId === reporteId)
            .sort((a, b) => comparar(new Date(a.creadoEn).getTime(), new Date(b.creadoEn).getTime(), 'desc') || b.id - a.id)
            .map((h) => ({ ...h, usuario: autor(h.usuarioId) }));
    }
};
