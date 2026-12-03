import { obtenerRepositorios } from '../repositories/index.js';
import { ESTADOS_PERMITIDOS } from './reportes.service.js';

const DIA_MS = 24 * 60 * 60 * 1000;
const DIAS_SERIE = 30;
const ZONA_HORARIA = process.env.ZONA_HORARIA_METRICAS || 'America/Bogota';

// Fecha local YYYY-MM-DD (en-CA da ese formato) para agrupar por día en la zona del campus.
const diaLocal = (fecha) => new Date(fecha).toLocaleDateString('en-CA', { timeZone: ZONA_HORARIA });
const porcentaje = (parte, total) => (total > 0 ? Math.round((parte / total) * 1000) / 10 : 0);
const redondear = (valor) => (valor === null ? null : Math.round(valor * 10) / 10);

function mediana(valores) {
    if (!valores.length) return null;
    const ordenados = [...valores].sort((a, b) => a - b);
    const mitad = Math.floor(ordenados.length / 2);
    return ordenados.length % 2 ? ordenados[mitad] : (ordenados[mitad - 1] + ordenados[mitad]) / 2;
}

function serieDiaria(ahora, { usuarios, reportes, comentarios, votos }) {
    const dias = new Map();
    for (let i = DIAS_SERIE - 1; i >= 0; i--) {
        dias.set(diaLocal(ahora.getTime() - i * DIA_MS), { registros: 0, reportes: 0, comentarios: 0, votos: 0 });
    }
    const sumar = (lista, campo) => {
        for (const item of lista) {
            const dia = dias.get(diaLocal(item.creadoEn));
            if (dia) dia[campo]++;
        }
    };
    sumar(usuarios, 'registros');
    sumar(reportes, 'reportes');
    sumar(comentarios, 'comentarios');
    sumar(votos, 'votos');
    return [...dias].map(([fecha, conteos]) => ({ fecha, ...conteos }));
}

// Métricas del panel de administración (totales, actividad y las 4 métricas recomendadas).
async function obtener(ahora = new Date()) {
    const t = ahora.getTime();
    const desde = new Date(t - DIAS_SERIE * DIA_MS);
    const datos = await obtenerRepositorios().metricas.obtenerDatos({ desde });
    const { usuarios, reportes, comentarios, votos, resoluciones, categorias } = datos;

    const activosDesde = (ms) => usuarios.filter((u) => u.ultimoAcceso && new Date(u.ultimoAcceso).getTime() >= t - ms).length;
    const nuevosDesde = (ms) => usuarios.filter((u) => new Date(u.creadoEn).getTime() >= t - ms).length;
    const dau = activosDesde(DIA_MS);
    const wau = activosDesde(7 * DIA_MS);
    const mau = activosDesde(30 * DIA_MS);

    // Participación: usuarios que reportaron, comentaron o votaron en los últimos 30 días.
    const participantes = new Set();
    for (const r of reportes) if (new Date(r.creadoEn) >= desde) participantes.add(r.usuarioId);
    for (const c of comentarios) participantes.add(c.usuarioId);
    for (const v of votos) participantes.add(v.usuarioId);

    // Resolución: primera vez que cada reporte pasó a "resuelto" (solo los que siguen resueltos).
    const creado = new Map(reportes.map((r) => [r.id, new Date(r.creadoEn).getTime()]));
    const resueltosActuales = new Set(reportes.filter((r) => r.estado === 'resuelto').map((r) => r.id));
    const primeraResolucion = new Map();
    for (const h of resoluciones) {
        if (resueltosActuales.has(h.reporteId) && !primeraResolucion.has(h.reporteId)) {
            primeraResolucion.set(h.reporteId, new Date(h.creadoEn).getTime());
        }
    }
    const horas = [...primeraResolucion]
        .filter(([id]) => creado.has(id))
        .map(([id, fecha]) => Math.max(0, fecha - creado.get(id)) / 3_600_000);
    const sinResolver = reportes.filter((r) => r.estado !== 'resuelto');

    const sectores = categorias.map(({ id, nombre }) => {
        const propios = reportes.filter((r) => r.categoriaId === id);
        const contar = (estado) => propios.filter((r) => r.estado === estado).length;
        return {
            id,
            nombre,
            total: propios.length,
            pendientes: contar('pendiente'),
            enProceso: contar('en_proceso'),
            resueltos: contar('resuelto'),
            apoyos: propios.reduce((acc, r) => acc + (r.totalVotos || 0), 0)
        };
    }).sort((a, b) => (b.pendientes + b.enProceso) - (a.pendientes + a.enProceso) || b.apoyos - a.apoyos || a.id - b.id);

    return {
        generadoEn: ahora,
        usuarios: {
            total: usuarios.length,
            estudiantes: usuarios.filter((u) => u.rol !== 'admin').length,
            admins: usuarios.filter((u) => u.rol === 'admin').length,
            suspendidos: usuarios.filter((u) => u.activo === false).length,
            nuevos7d: nuevosDesde(7 * DIA_MS),
            nuevos30d: nuevosDesde(30 * DIA_MS),
            nuncaIngresaron: usuarios.filter((u) => !u.ultimoAcceso).length
        },
        contenido: {
            reportes: reportes.length,
            comentarios: datos.totalComentarios,
            votos: datos.totalVotos,
            porEstado: ESTADOS_PERMITIDOS.map((estado) => ({ estado, cantidad: reportes.filter((r) => r.estado === estado).length }))
        },
        recomendadas: {
            actividad: { dau, wau, mau, stickiness: porcentaje(dau, mau) },
            participacion: {
                participantes30d: participantes.size,
                tasaSobreActivos: porcentaje(participantes.size, mau),
                tasaSobreRegistrados: porcentaje(participantes.size, usuarios.length)
            },
            resolucion: {
                total: reportes.length,
                resueltos: resueltosActuales.size,
                tasa: porcentaje(resueltosActuales.size, reportes.length),
                horasMedia: redondear(horas.length ? horas.reduce((a, b) => a + b, 0) / horas.length : null),
                horasMediana: redondear(mediana(horas)),
                sinResolverMas7d: sinResolver.filter((r) => new Date(r.creadoEn).getTime() < t - 7 * DIA_MS).length
            },
            sectores
        },
        serieDiaria: serieDiaria(ahora, { usuarios, reportes, comentarios, votos })
    };
}

export { obtener };
