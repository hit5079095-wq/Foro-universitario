import * as conexion from '../database/conexion.js';
import repositoriosMemoria from './memoria/index.js';
import crearRepositoriosPrisma from './prisma/index.js';

let repositoriosPrisma = null;
let clientePrisma = null;
let sustitutos = null;

function base() {
    if (conexion.obtenerModo() !== 'prisma') return repositoriosMemoria;
    const prisma = conexion.obtenerPrisma();
    if (!repositoriosPrisma || clientePrisma !== prisma) {
        repositoriosPrisma = crearRepositoriosPrisma(prisma);
        clientePrisma = prisma;
    }
    return repositoriosPrisma;
}

// Devuelve los repositorios activos (Prisma o memoria según la conexión, o los sustituidos en tests).
function obtenerRepositorios() {
    return sustitutos ? { ...base(), ...sustitutos } : base();
}

// Sustituye uno o varios repositorios (p. ej. dobles de prueba). Los no indicados siguen siendo los reales.
function usarRepositorios(repos) {
    sustitutos = { ...repos };
}

function restaurarRepositorios() {
    sustitutos = null;
}

export { obtenerRepositorios, usarRepositorios, restaurarRepositorios, repositoriosMemoria, crearRepositoriosPrisma };
