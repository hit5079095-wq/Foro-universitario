const INCLUIR = {
    categoria: { select: { id: true, nombre: true } },
    autor: { select: { nombre: true } }
};
const ORDEN = [{ creadoEn: 'desc' }, { id: 'desc' }];

export default (prisma) => ({
    // Activos y sin expirar: los globales y, si se indica, los del sector (categoría).
    listarVigentes({ categoriaId, ahora = new Date() } = {}) {
        return prisma.anuncio.findMany({
            where: {
                activo: true,
                AND: [
                    { OR: [{ expiraEn: null }, { expiraEn: { gt: ahora } }] },
                    { OR: [{ categoriaId: null }, ...(categoriaId ? [{ categoriaId }] : [])] }
                ]
            },
            include: INCLUIR,
            orderBy: ORDEN
        });
    },

    listarTodos() {
        return prisma.anuncio.findMany({ include: INCLUIR, orderBy: ORDEN });
    },

    crear(datos) {
        return prisma.anuncio.create({ data: datos, include: INCLUIR });
    },

    actualizarActivo(id, activo) {
        return prisma.anuncio.update({ where: { id }, data: { activo }, include: INCLUIR });
    },

    async eliminar(id) {
        const { count } = await prisma.anuncio.deleteMany({ where: { id } });
        return count;
    }
});
