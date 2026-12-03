import { obtenerStore, siguienteId } from '../../database/memoria/store.js';
import { comparar, incluye } from './comun.js';
import { errorDuplicado, errorNoEncontrado } from '../errores.js';

const publico = (u) => ({ id: u.id, nombre: u.nombre, correo: u.correo, rol: u.rol, creadoEn: u.creadoEn });
const resumen = (u) => ({ id: u.id, nombre: u.nombre, rol: u.rol, creadoEn: u.creadoEn });

// Vista de administración: datos de cuenta y actividad, NUNCA passwordHash.
function admin(u) {
    const store = obtenerStore();
    return {
        id: u.id,
        nombre: u.nombre,
        correo: u.correo,
        rol: u.rol,
        activo: u.activo !== false,
        creadoEn: u.creadoEn,
        ultimoAcceso: u.ultimoAcceso ?? null,
        _count: {
            reportes: store.reportes.filter((r) => r.usuarioId === u.id).length,
            comentarios: store.comentarios.filter((c) => c.usuarioId === u.id).length,
            votos: store.votos.filter((v) => v.usuarioId === u.id).length
        }
    };
}

const porId = (id) => obtenerStore().usuarios.find((u) => u.id === id);

function exigir(id) {
    const usuario = porId(id);
    if (!usuario) throw errorNoEncontrado('Usuario no encontrado');
    return usuario;
}

export default {
    async buscarPorCorreo(correo) {
        const usuario = obtenerStore().usuarios.find((u) => u.correo.toLowerCase() === correo.toLowerCase());
        return usuario ? { ...usuario } : null;
    },

    async buscarPorId(id) {
        const usuario = porId(id);
        return usuario ? publico(usuario) : null;
    },

    async existe(id) {
        return Boolean(porId(id));
    },

    async obtenerPasswordHash(id) {
        return porId(id)?.passwordHash ?? null;
    },

    async crear({ nombre, correo, passwordHash, rol }) {
        const store = obtenerStore();
        if (store.usuarios.some((u) => u.correo.toLowerCase() === correo.toLowerCase())) {
            throw errorDuplicado('El correo ya existe');
        }
        const usuario = { id: siguienteId('usuario'), nombre, correo, passwordHash, rol, creadoEn: new Date() };
        store.usuarios.push(usuario);
        return publico(usuario);
    },

    async actualizarNombre(id, nombre) {
        const usuario = exigir(id);
        usuario.nombre = nombre;
        return publico(usuario);
    },

    async actualizarPasswordHash(id, passwordHash) {
        exigir(id).passwordHash = passwordHash;
    },

    async listar() {
        return [...obtenerStore().usuarios]
            .sort((a, b) => comparar(a.creadoEn.getTime(), b.creadoEn.getTime(), 'desc') || b.id - a.id)
            .map(resumen);
    },

    async actualizarRol(id, rol) {
        const usuario = exigir(id);
        usuario.rol = rol;
        return resumen(usuario);
    },

    // --- Administración ---

    async listarAdmin({ filtros = {}, skip = 0, take = 20 } = {}) {
        const { q, rol, activo } = filtros;
        const items = obtenerStore().usuarios
            .filter((u) => (rol === undefined || u.rol === rol) &&
                (activo === undefined || (u.activo !== false) === activo) &&
                (!q || incluye(u.nombre, q) || incluye(u.correo, q)))
            .sort((a, b) => comparar(a.creadoEn.getTime(), b.creadoEn.getTime(), 'desc') || b.id - a.id);
        return { total: items.length, items: items.slice(skip, skip + take).map(admin) };
    },

    async buscarAdmin(id) {
        const usuario = porId(id);
        return usuario ? admin(usuario) : null;
    },

    async actualizarActivo(id, activo) {
        const usuario = exigir(id);
        usuario.activo = activo;
        return admin(usuario);
    },

    async registrarAcceso(id, fecha) {
        const usuario = porId(id);
        if (usuario) usuario.ultimoAcceso = fecha;
    },

    async eliminarConContenido(id) {
        exigir(id);
        const store = obtenerStore();
        const reportes = new Set(store.reportes.filter((r) => r.usuarioId === id).map((r) => r.id));
        const deUsuarioOReporte = (x) => x.usuarioId === id || reportes.has(x.reporteId);
        store.reportes = store.reportes.filter((r) => !reportes.has(r.id));
        store.comentarios = store.comentarios.filter((x) => !deUsuarioOReporte(x));
        store.votos = store.votos.filter((x) => !deUsuarioOReporte(x));
        store.historialEstados = store.historialEstados.filter((x) => !deUsuarioOReporte(x));
        store.anuncios = store.anuncios.filter((a) => a.autorId !== id);
        store.usuarios = store.usuarios.filter((u) => u.id !== id);
    }
};
