import express from 'express';
import * as adminController from '../controllers/adminController.js';
import verificarToken from '../middlewares/verificarToken.js';
import soloAdmin from '../middlewares/soloAdmin.js';
import validar from '../middlewares/validar.js';
import esquemas from '../validators/esquemas.js';

// Panel de administración: todas las rutas exigen token de un admin.
const router = express.Router();
router.use(verificarToken, soloAdmin);

router.get('/metricas', adminController.metricas);
router.get('/usuarios', adminController.listarUsuarios);
router.patch('/usuarios/:id/estado', validar(esquemas.activo), adminController.cambiarEstadoUsuario);
router.delete('/usuarios/:id', adminController.eliminarUsuario);
router.get('/anuncios', adminController.listarAnuncios);
router.post('/anuncios', validar(esquemas.anuncio), adminController.crearAnuncio);
router.patch('/anuncios/:id/estado', validar(esquemas.activo), adminController.cambiarEstadoAnuncio);
router.delete('/anuncios/:id', adminController.eliminarAnuncio);

export default router;
