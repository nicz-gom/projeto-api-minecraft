import { Router } from 'express';
import type { ServidoresController } from '../controllers/servidores.controller.js';

export function criarRotasServidores(controller: ServidoresController): Router {
  const router = Router();
  router.get('/:endereco', controller.consultar);
  return router;
}
