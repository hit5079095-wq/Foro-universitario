import express from 'express';
import * as categoriasController from '../controllers/categoriasController.js';
import verificarToken from '../middlewares/verificarToken.js';
import soloAdmin from '../middlewares/soloAdmin.js';
import validar from '../middlewares/validar.js';
import esquemas from '../validators/esquemas.js';

const router = express.Router();

router.get('/', categoriasController.listar);
router.post('/', verificarToken, soloAdmin, validar(esquemas.categoria), categoriasController.crear);
router.put('/:id', verificarToken, soloAdmin, validar(esquemas.categoria), categoriasController.editar);
router.delete('/:id', verificarToken, soloAdmin, categoriasController.eliminar);

export default router;
