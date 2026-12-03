import express from 'express';
import * as anunciosController from '../controllers/anunciosController.js';

const router = express.Router();

router.get('/', anunciosController.listarVigentes);

export default router;
