import express from 'express';
import rutasAuth from './auth.js';
import rutasCategorias from './categorias.js';
import rutasReportes from './reportes.js';
import rutasUsuarios from './usuarios.js';
import rutasEstadisticas from './estadisticas.js';
import rutasComentarios from './comentarios.js';
import rutasAnuncios from './anuncios.js';
import rutasAdmin from './admin.js';

// Monta todas las rutas de la API; app.js lo usa bajo /api.
const router = express.Router();

router.use('/auth', rutasAuth);
router.use('/categorias', rutasCategorias);
router.use('/reportes', rutasReportes);
router.use('/usuarios', rutasUsuarios);
router.use('/estadisticas', rutasEstadisticas);
router.use('/anuncios', rutasAnuncios);
router.use('/admin', rutasAdmin);
router.use('/', rutasComentarios);

export default router;
