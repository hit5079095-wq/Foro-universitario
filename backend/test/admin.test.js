import assert from 'node:assert/strict';
import test from 'node:test';
import { reiniciarStore } from '../src/database/memoria/store.js';
import { restaurarRepositorios } from '../src/repositories/index.js';
import { olvidarActividad } from '../src/utils/actividad.js';

test('panel de administración: métricas, usuarios y anuncios', async (t) => {
    const secretoAnterior = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'secreto-de-prueba-admin';
    restaurarRepositorios();
    reiniciarStore();
    olvidarActividad();

    const { default: app } = await import('../src/app.js');
    const servidor = app.listen(0);
    await new Promise((resolve) => servidor.once('listening', resolve));
    t.after(() => {
        servidor.close();
        if (secretoAnterior === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = secretoAnterior;
    });

    const base = `http://127.0.0.1:${servidor.address().port}`;
    const pedir = async (ruta, { metodo = 'GET', token, cuerpo } = {}) => {
        const respuesta = await fetch(base + ruta, {
            method: metodo,
            headers: {
                Accept: 'application/json',
                ...(cuerpo ? { 'Content-Type': 'application/json' } : {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {})
            },
            body: cuerpo ? JSON.stringify(cuerpo) : undefined
        });
        return { status: respuesta.status, body: await respuesta.json() };
    };
    const login = async (correo, password) =>
        (await pedir('/api/auth/login', { metodo: 'POST', cuerpo: { correo, password } }));

    const admin = (await login('admin@foro.com', process.env.ADMIN_PASSWORD || 'Admin1234')).body.token;
    const ana = (await login('ana@foro.com', 'Estudiante123')).body.token;

    // Solo admins.
    assert.equal((await pedir('/api/admin/metricas')).status, 401);
    assert.equal((await pedir('/api/admin/metricas', { token: ana })).status, 403);

    // El login registra la actividad (asíncrona): espera un tick.
    await new Promise((resolve) => setImmediate(resolve));
    const metricas = await pedir('/api/admin/metricas', { token: admin });
    assert.equal(metricas.status, 200);
    const m = metricas.body.data;
    assert.equal(m.usuarios.total, 4);
    assert.equal(m.usuarios.admins, 1);
    assert.equal(m.recomendadas.actividad.dau, 2);
    assert.equal(m.recomendadas.resolucion.resueltos, 2);
    assert.equal(m.recomendadas.resolucion.tasa, 50);
    assert.equal(m.serieDiaria.length, 30);
    assert.equal(m.recomendadas.sectores.length, 8);

    // Listado de cuentas: nunca expone la contraseña ni su hash.
    const usuarios = await pedir('/api/admin/usuarios?q=demo&rol=estudiante', { token: admin });
    assert.equal(usuarios.status, 200);
    assert.equal(usuarios.body.total, 3);
    const texto = JSON.stringify(usuarios.body);
    assert.equal(/password/i.test(texto), false);
    const anaFila = usuarios.body.data.find((u) => u.correo === 'ana@foro.com');
    assert.equal(anaFila.totalReportes, 2);
    assert.ok(anaFila.ultimoAcceso);

    // Suspender: bloquea el login; no puede suspenderse a sí mismo.
    assert.equal((await pedir('/api/admin/usuarios/1/estado', { metodo: 'PATCH', token: admin, cuerpo: { activo: false } })).status, 403);
    const suspendida = await pedir(`/api/admin/usuarios/${anaFila.id}/estado`, { metodo: 'PATCH', token: admin, cuerpo: { activo: false } });
    assert.equal(suspendida.body.data.activo, false);
    assert.equal((await login('ana@foro.com', 'Estudiante123')).status, 403);
    assert.equal((await login('ana@foro.com', 'incorrecta')).status, 401);
    await pedir(`/api/admin/usuarios/${anaFila.id}/estado`, { metodo: 'PATCH', token: admin, cuerpo: { activo: true } });
    assert.equal((await login('ana@foro.com', 'Estudiante123')).status, 200);

    // Anuncios: global + por sector.
    const global = await pedir('/api/admin/anuncios', { metodo: 'POST', token: admin, cuerpo: { titulo: 'Mantenimiento', contenido: 'La plataforma se reinicia el viernes.' } });
    assert.equal(global.status, 201);
    assert.equal(global.body.data.categoria, null);
    const sector = await pedir('/api/admin/anuncios', { metodo: 'POST', token: admin, cuerpo: { titulo: 'Biblioteca', contenido: 'Horario extendido en parciales.', tipo: 'aviso', categoriaId: '6' } });
    assert.equal(sector.body.data.categoria.nombre, 'Biblioteca');
    assert.equal((await pedir('/api/admin/anuncios', { metodo: 'POST', token: admin, cuerpo: { titulo: 'X', contenido: 'corto' } })).status, 400);
    assert.equal((await pedir('/api/admin/anuncios', { metodo: 'POST', token: ana, cuerpo: { titulo: 'Hola', contenido: 'No debería poder.' } })).status, 403);

    assert.equal((await pedir('/api/anuncios')).body.data.length, 1);
    assert.equal((await pedir('/api/anuncios?categoriaId=6')).body.data.length, 2);
    await pedir(`/api/admin/anuncios/${global.body.data.id}/estado`, { metodo: 'PATCH', token: admin, cuerpo: { activo: false } });
    assert.equal((await pedir('/api/anuncios')).body.data.length, 0);
    assert.equal((await pedir(`/api/admin/anuncios/${sector.body.data.id}`, { metodo: 'DELETE', token: admin })).status, 200);
    assert.equal((await pedir('/api/admin/anuncios', { token: admin })).body.data.length, 1);

    // Eliminar cuenta: borra también sus reportes.
    assert.equal((await pedir('/api/admin/usuarios/1', { metodo: 'DELETE', token: admin })).status, 403);
    assert.equal((await pedir(`/api/admin/usuarios/${anaFila.id}`, { metodo: 'DELETE', token: admin })).status, 200);
    assert.equal((await pedir(`/api/usuarios/${anaFila.id}/reportes`)).status, 404);
    assert.equal((await pedir('/api/reportes')).body.total, 2);
});
