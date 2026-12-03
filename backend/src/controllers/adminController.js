import * as adminService from '../services/admin.service.js';
import * as metricasService from '../services/metricas.service.js';
import * as anunciosService from '../services/anuncios.service.js';
import { exigirId, respuestaPaginada } from '../utils/paginacion.js';

async function metricas(req, res) {
    const data = await metricasService.obtener();
    return res.json({ status: 'success', message: 'Métricas obtenidas', data });
}

async function listarUsuarios(req, res) {
    const resultado = await adminService.listarUsuarios(req.query);
    return res.json(respuestaPaginada('Usuarios obtenidos', resultado, resultado.items));
}

async function cambiarEstadoUsuario(req, res) {
    const id = exigirId(req.params.id, 'del usuario');
    const usuario = await adminService.cambiarActivo(id, req.body.activo, req.usuario);
    return res.json({ status: 'success', message: usuario.activo ? 'Cuenta reactivada' : 'Cuenta suspendida', data: usuario });
}

async function eliminarUsuario(req, res) {
    const id = exigirId(req.params.id, 'del usuario');
    await adminService.eliminarUsuario(id, req.usuario);
    return res.json({ status: 'success', message: 'Cuenta eliminada', data: null });
}

async function listarAnuncios(req, res) {
    const data = await anunciosService.listarTodos();
    return res.json({ status: 'success', message: 'Anuncios obtenidos', data });
}

async function crearAnuncio(req, res) {
    const data = await anunciosService.crear(req.body, req.usuario);
    return res.status(201).json({ status: 'success', message: 'Anuncio publicado', data });
}

async function cambiarEstadoAnuncio(req, res) {
    const id = exigirId(req.params.id, 'del anuncio');
    const data = await anunciosService.cambiarActivo(id, req.body.activo);
    return res.json({ status: 'success', message: data.activo ? 'Anuncio activado' : 'Anuncio desactivado', data });
}

async function eliminarAnuncio(req, res) {
    const id = exigirId(req.params.id, 'del anuncio');
    await anunciosService.eliminar(id);
    return res.json({ status: 'success', message: 'Anuncio eliminado', data: null });
}

export {
    metricas, listarUsuarios, cambiarEstadoUsuario, eliminarUsuario,
    listarAnuncios, crearAnuncio, cambiarEstadoAnuncio, eliminarAnuncio
};
