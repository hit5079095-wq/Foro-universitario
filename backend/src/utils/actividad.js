import { obtenerRepositorios } from '../repositories/index.js';

// Registra la última actividad de un usuario autenticado para las métricas de usuarios activos.
// Se escribe como máximo una vez cada INTERVALO por usuario y nunca bloquea ni rompe la petición.
const INTERVALO_MS = 5 * 60 * 1000;
const ultimaEscritura = new Map();

function registrarActividad(usuarioId, ahora = Date.now()) {
    const anterior = ultimaEscritura.get(usuarioId);
    if (anterior !== undefined && ahora - anterior < INTERVALO_MS) return;
    ultimaEscritura.set(usuarioId, ahora);

    Promise.resolve()
        .then(() => obtenerRepositorios().usuario.registrarAcceso?.(usuarioId, new Date(ahora)))
        .catch((error) => console.warn('No se pudo registrar la actividad del usuario:', error.message));
}

// Olvida el registro de un usuario (p. ej. tras eliminar su cuenta) o de todos (tests).
function olvidarActividad(usuarioId) {
    if (usuarioId === undefined) ultimaEscritura.clear();
    else ultimaEscritura.delete(usuarioId);
}

export { registrarActividad, olvidarActividad };
