import express from 'express';
import * as estadisticasController from '../controllers/estadisticasController.js';

const router = express.Router();

router.get('/', estadisticasController.obtener);

export default router;
