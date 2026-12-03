import { obtenerRepositorios } from '../repositories/index.js';
import ErrorHttp from '../utils/ErrorHttp.js';
import { obtenerPaginacion } from '../utils/paginacion.js';
import { olvidarActividad } from '../utils/actividad.js';

const repos = () => obtenerRepositorios();
const noEncontrado = () => new ErrorHttp(404, 'Usuario no encontrado');

// Forma pública para el panel: sin passwordHash (el repositorio ni siquiera lo selecciona).
function serializarUsuarioAdmin(u) {
    return {
        id: u.id,
        nombre: u.nombre,
        correo: u.correo,
        rol: u.rol,
        activo: u.activo !== false,
        creadoEn: u.creadoEn,
        ultimoAcceso: u.ultimoAcceso ?? null,
        totalReportes: u._count?.reportes ?? 0,
        totalComentarios: u._count?.comentarios ?? 0,
        totalVotos: u._count?.votos ?? 0
    };
}

async function listarUsuarios(query = {}) {
    const paginacion = obtenerPaginacion({ limite: '20', ...query });
    const filtros = {};
    if (query.q !== undefined) {
        if (typeof query.q !== 'string') throw new ErrorHttp(400, 'El parámetro q debe ser texto');
        if (query.q.trim()) filtros.q = query.q.trim();
    }
    if (query.rol !== undefined) {
        if (!['estudiante', 'admin'].includes(query.rol)) throw new ErrorHttp(400, 'El rol debe ser estudiante o admin');
        filtros.rol = query.rol;
    }
    if (query.estado !== undefined) {
        if (!['activo', 'suspendido'].includes(query.estado)) throw new ErrorHttp(400, 'El estado debe ser activo o suspendido');
        filtros.activo = query.estado === 'activo';
    }

    const { total, items } = await repos().usuario.listarAdmin({ filtros, skip: paginacion.skip, take: paginacion.take });
    return { total, pagina: paginacion.pagina, limite: paginacion.limite, items: items.map(serializarUsuarioAdmin) };
}

async function cambiarActivo(usuarioId, activo, usuarioActual) {
    if (usuarioId === usuarioActual.id && !activo) throw new ErrorHttp(403, 'No puedes suspender tu propia cuenta');
    if (!(await repos().usuario.existe(usuarioId))) throw noEncontrado();
    return serializarUsuarioAdmin(await repos().usuario.actualizarActivo(usuarioId, activo));
}

async function eliminarUsuario(usuarioId, usuarioActual) {
    if (usuarioId === usuarioActual.id) throw new ErrorHttp(403, 'No puedes eliminar tu propia cuenta desde el panel');
    if (!(await repos().usuario.existe(usuarioId))) throw noEncontrado();
    await repos().usuario.eliminarConContenido(usuarioId);
    olvidarActividad(usuarioId);
}

export { listarUsuarios, cambiarActivo, eliminarUsuario, serializarUsuarioAdmin };
