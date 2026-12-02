import express from 'express';
import rutasAuth from './auth.js';
import rutasCategorias from './categorias.js';
import rutasReportes from './reportes.js';
import rutasUsuarios from './usuarios.js';
import rutasEstadisticas from './estadisticas.js';
import rutasComentarios from './comentarios.js';

// Monta todas las rutas de la API; app.js lo usa bajo /api.
const router = express.Router();

router.use('/auth', rutasAuth);
router.use('/categorias', rutasCategorias);
router.use('/reportes', rutasReportes);
router.use('/usuarios', rutasUsuarios);
router.use('/estadisticas', rutasEstadisticas);
router.use('/', rutasComentarios);

export default router;
