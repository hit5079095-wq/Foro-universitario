import express from 'express';
import * as usuariosController from '../controllers/usuariosController.js';
import verificarToken from '../middlewares/verificarToken.js';
import verificarTokenOpcional from '../middlewares/verificarTokenOpcional.js';
import soloAdmin from '../middlewares/soloAdmin.js';
import validar from '../middlewares/validar.js';
import esquemas from '../validators/esquemas.js';

const router = express.Router();

router.get('/', verificarToken, soloAdmin, usuariosController.listar);
router.patch('/:id/rol', verificarToken, soloAdmin, validar(esquemas.rol), usuariosController.cambiarRol);
router.get('/:id/reportes', verificarTokenOpcional, usuariosController.listarReportes);

export default router;
