import express from 'express';
import * as comentariosController from '../controllers/comentariosController.js';
import verificarToken from '../middlewares/verificarToken.js';
import validar from '../middlewares/validar.js';
import esquemas from '../validators/esquemas.js';

const router = express.Router();

router.post('/reportes/:id/comentarios', verificarToken, validar(esquemas.comentario), comentariosController.crear);
router.get('/reportes/:id/comentarios', comentariosController.listarPorReporte);
router.put('/comentarios/:id', verificarToken, validar(esquemas.comentario), comentariosController.editar);
router.delete('/comentarios/:id', verificarToken, comentariosController.eliminar);

export default router;
