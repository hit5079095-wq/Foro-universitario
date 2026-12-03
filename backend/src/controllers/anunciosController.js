import * as anunciosService from '../services/anuncios.service.js';

async function listarVigentes(req, res) {
    const data = await anunciosService.listarVigentes(req.query);
    return res.json({ status: 'success', message: 'Anuncios obtenidos', data });
}

export { listarVigentes };
