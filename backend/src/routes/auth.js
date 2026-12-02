import express from 'express';
import * as authController from '../controllers/authController.js';
import verificarToken from '../middlewares/verificarToken.js';
import validar from '../middlewares/validar.js';
import esquemas from '../validators/esquemas.js';

const router = express.Router();

router.post('/registro', validar(esquemas.registro), authController.registro);
router.post('/login', validar(esquemas.login), authController.login);
router.get('/perfil', verificarToken, authController.perfil);
router.put('/perfil', verificarToken, validar(esquemas.editarPerfil), authController.editarPerfil);
router.put('/password', verificarToken, validar(esquemas.cambiarPassword), authController.cambiarPassword);
router.get('/mis-reportes', verificarToken, authController.misReportes);

export default router;
