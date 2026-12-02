import * as estadisticasService from '../services/estadisticas.service.js';

async function obtener(req, res) {
    const data = await estadisticasService.obtener();
    return res.json({ status: 'success', message: 'Estadísticas obtenidas', data });
}

export { obtener };
