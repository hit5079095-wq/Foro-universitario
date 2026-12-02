import express from 'express';
import * as reportesController from '../controllers/reportesController.js';
import verificarToken from '../middlewares/verificarToken.js';
import verificarTokenOpcional from '../middlewares/verificarTokenOpcional.js';
import validar from '../middlewares/validar.js';
import esquemas from '../validators/esquemas.js';
import * as votosController from '../controllers/votosController.js';

const router = express.Router();

router.get('/', verificarTokenOpcional, reportesController.listar);
router.get('/:id/historial', reportesController.historial);
router.post('/:id/votos', verificarToken, votosController.crear);
router.delete('/:id/votos', verificarToken, votosController.eliminar);
router.get('/:id', verificarTokenOpcional, reportesController.obtener);
router.post('/', verificarToken, validar(esquemas.reporte), reportesController.crear);
router.put('/:id', verificarToken, validar(esquemas.editarReporte), reportesController.editar);
router.patch('/:id/estado', verificarToken, validar(esquemas.estado), reportesController.actualizarEstado);
router.delete('/:id', verificarToken, reportesController.eliminar);

export default router;
