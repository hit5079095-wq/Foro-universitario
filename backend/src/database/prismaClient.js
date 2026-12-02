import { createRequire } from 'module';

// require síncrono para conservar la carga perezosa de @prisma/client.
const require = createRequire(import.meta.url);

let cliente = null;

// Instancia perezosa de PrismaClient (solo se crea si hay DATABASE_URL y se intenta conectar).
function obtenerPrismaClient() {
    if (!cliente) {
        const { PrismaClient } = require('@prisma/client');
        cliente = new PrismaClient();
    }
    return cliente;
}

export { obtenerPrismaClient };
