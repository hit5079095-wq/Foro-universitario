import { obtenerRepositorios } from '../repositories/index.js';
import ErrorHttp from '../utils/ErrorHttp.js';
import { obtenerIdPositivo } from '../utils/paginacion.js';

const TIPOS_ANUNCIO = ['info', 'aviso', 'urgente'];
const repos = () => obtenerRepositorios();

function serializarAnuncio(a) {
    return {
        id: a.id,
        titulo: a.titulo,
        contenido: a.contenido,
        tipo: a.tipo,
        categoriaId: a.categoriaId ?? null,
        // null = anuncio global.
        categoria: a.categoria ?? null,
        autor: a.autor?.nombre ?? 'Usuario',
        activo: a.activo,
        creadoEn: a.creadoEn,
        expiraEn: a.expiraEn ?? null
    };
}

// Público: globales + los del sector pedido.
async function listarVigentes(query = {}) {
    let categoriaId;
    if (query.categoriaId !== undefined && query.categoriaId !== '') {
        categoriaId = obtenerIdPositivo(query.categoriaId);
        if (!categoriaId) throw new ErrorHttp(400, 'El identificador de categoría no es válido');
    }
    const anuncios = await repos().anuncio.listarVigentes({ categoriaId });
    return anuncios.map(serializarAnuncio);
}

async function listarTodos() {
    return (await repos().anuncio.listarTodos()).map(serializarAnuncio);
}

async function crear({ titulo, contenido, tipo, categoriaId, expiraEn }, usuario) {
    if (categoriaId && !(await repos().categoria.existe(categoriaId))) {
        throw new ErrorHttp(400, 'El sector (categoría) indicado no existe');
    }
    if (expiraEn && expiraEn <= new Date()) {
        throw new ErrorHttp(400, 'La fecha de expiración debe estar en el futuro');
    }
    const anuncio = await repos().anuncio.crear({
        titulo,
        contenido,
        tipo,
        categoriaId: categoriaId ?? null,
        autorId: usuario.id,
        expiraEn: expiraEn ?? null
    });
    return serializarAnuncio(anuncio);
}

async function cambiarActivo(id, activo) {
    const anuncio = await repos().anuncio.actualizarActivo(id, activo);
    if (!anuncio) throw new ErrorHttp(404, 'Anuncio no encontrado');
    return serializarAnuncio(anuncio);
}

async function eliminar(id) {
    if (!(await repos().anuncio.eliminar(id))) throw new ErrorHttp(404, 'Anuncio no encontrado');
}

export { listarVigentes, listarTodos, crear, cambiarActivo, eliminar, TIPOS_ANUNCIO };
