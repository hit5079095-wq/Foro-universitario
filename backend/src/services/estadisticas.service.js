import { obtenerRepositorios } from '../repositories/index.js';
import { serializarReporte } from '../utils/serializadores.js';
import { ESTADOS_PERMITIDOS } from './reportes.service.js';

async function obtener() {
    const datos = await obtenerRepositorios().estadisticas.obtener();
    return {
        totalReportes: datos.totalReportes,
        porEstado: ESTADOS_PERMITIDOS.map((estado) => ({ estado, cantidad: datos.conteoPorEstado[estado] || 0 })),
        porCategoria: datos.categorias.map(({ id, nombre, cantidad }) => ({ id, nombre, cantidad })),
        totalUsuarios: datos.totalUsuarios,
        totalComentarios: datos.totalComentarios,
        // Sin usuario: serializarReporte no agrega yaVote.
        reportesRecientes: datos.recientes.map(serializarReporte)
    };
}

export { obtener };
