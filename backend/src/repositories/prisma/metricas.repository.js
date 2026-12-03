// Datos crudos para el panel de administración; el cálculo de métricas vive en metricas.service.js
// para que Prisma y memoria den exactamente los mismos resultados.
export default (prisma) => ({
    async obtenerDatos({ desde }) {
        const [usuarios, reportes, comentarios, votos, totalComentarios, totalVotos, resoluciones, categorias] =
            await prisma.$transaction([
                prisma.usuario.findMany({ select: { id: true, rol: true, activo: true, creadoEn: true, ultimoAcceso: true } }),
                prisma.reporte.findMany({
                    select: {
                        id: true, usuarioId: true, categoriaId: true, estado: true, creadoEn: true,
                        _count: { select: { votos: true } }
                    }
                }),
                prisma.comentario.findMany({ where: { creadoEn: { gte: desde } }, select: { usuarioId: true, creadoEn: true } }),
                prisma.voto.findMany({ where: { creadoEn: { gte: desde } }, select: { usuarioId: true, creadoEn: true } }),
                prisma.comentario.count(),
                prisma.voto.count(),
                prisma.historialEstado.findMany({
                    where: { estadoNuevo: 'resuelto' },
                    select: { reporteId: true, creadoEn: true },
                    orderBy: { creadoEn: 'asc' }
                }),
                prisma.categoria.findMany({ select: { id: true, nombre: true }, orderBy: { id: 'asc' } })
            ]);

        return {
            usuarios,
            reportes: reportes.map(({ _count, ...r }) => ({ ...r, totalVotos: _count.votos })),
            comentarios,
            votos,
            totalComentarios,
            totalVotos,
            resoluciones,
            categorias
        };
    }
});
