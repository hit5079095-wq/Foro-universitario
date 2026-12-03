const PUBLICO = { id: true, nombre: true, correo: true, rol: true, creadoEn: true };
const RESUMEN = { id: true, nombre: true, rol: true, creadoEn: true };
// Vista de administración: datos de cuenta y actividad, NUNCA passwordHash.
const ADMIN = {
    id: true,
    nombre: true,
    correo: true,
    rol: true,
    activo: true,
    creadoEn: true,
    ultimoAcceso: true,
    _count: { select: { reportes: true, comentarios: true, votos: true } }
};

function whereAdmin({ q, rol, activo } = {}) {
    return {
        ...(rol === undefined ? {} : { rol }),
        ...(activo === undefined ? {} : { activo }),
        ...(q ? {
            OR: [
                { nombre: { contains: q, mode: 'insensitive' } },
                { correo: { contains: q, mode: 'insensitive' } }
            ]
        } : {})
    };
}

export default (prisma) => ({
    // Incluye passwordHash: solo para autenticación.
    buscarPorCorreo(correo) {
        return prisma.usuario.findUnique({ where: { correo } });
    },

    buscarPorId(id) {
        return prisma.usuario.findUnique({ where: { id }, select: PUBLICO });
    },

    async existe(id) {
        return Boolean(await prisma.usuario.findUnique({ where: { id }, select: { id: true } }));
    },

    async obtenerPasswordHash(id) {
        const usuario = await prisma.usuario.findUnique({ where: { id }, select: { passwordHash: true } });
        return usuario ? usuario.passwordHash : null;
    },

    // Lanza P2002 si el correo ya existe.
    crear({ nombre, correo, passwordHash, rol }) {
        return prisma.usuario.create({ data: { nombre, correo, passwordHash, rol }, select: PUBLICO });
    },

    actualizarNombre(id, nombre) {
        return prisma.usuario.update({ where: { id }, data: { nombre }, select: PUBLICO });
    },

    async actualizarPasswordHash(id, passwordHash) {
        await prisma.usuario.update({ where: { id }, data: { passwordHash } });
    },

    listar() {
        return prisma.usuario.findMany({ select: RESUMEN, orderBy: [{ creadoEn: 'desc' }, { id: 'desc' }] });
    },

    actualizarRol(id, rol) {
        return prisma.usuario.update({ where: { id }, data: { rol }, select: RESUMEN });
    },

    // --- Administración ---

    async listarAdmin({ filtros = {}, skip = 0, take = 20 } = {}) {
        const where = whereAdmin(filtros);
        const [total, items] = await prisma.$transaction([
            prisma.usuario.count({ where }),
            prisma.usuario.findMany({ where, select: ADMIN, orderBy: [{ creadoEn: 'desc' }, { id: 'desc' }], skip, take })
        ]);
        return { total, items };
    },

    buscarAdmin(id) {
        return prisma.usuario.findUnique({ where: { id }, select: ADMIN });
    },

    actualizarActivo(id, activo) {
        return prisma.usuario.update({ where: { id }, data: { activo }, select: ADMIN });
    },

    async registrarAcceso(id, fecha) {
        await prisma.usuario.updateMany({ where: { id }, data: { ultimoAcceso: fecha } });
    },

    // Borra la cuenta y su contenido. Comentarios, votos e historial de sus reportes caen en cascada.
    async eliminarConContenido(id) {
        await prisma.$transaction([
            prisma.reporte.deleteMany({ where: { usuarioId: id } }),
            prisma.usuario.delete({ where: { id } })
        ]);
    }
});
