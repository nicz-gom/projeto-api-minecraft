import express, { type NextFunction, type Request, type Response } from 'express';
import type { Cache } from './cache/cache.js';
import type { StatusClient } from './clients/mcsrvstat.client.js';
import { ServidoresController } from './controllers/servidores.controller.js';
import { criarRotasServidores } from './routes/servidores.routes.js';
import { ServidoresService } from './services/servidores.service.js';

export interface Dependencias {
  client: StatusClient;
  cache: Cache;
  ttlSegundos?: number;
}

/** Monta o app recebendo as dependências de fora, para os testes trocarem client e cache. */
export function createApp({ client, cache, ttlSegundos = 300 }: Dependencias) {
  const service = new ServidoresService(client, cache, ttlSegundos);
  const controller = new ServidoresController(service);

  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api/servidores', criarRotasServidores(controller));

  // Qualquer erro inesperado vira um 500 em JSON, no mesmo formato dos outros erros.
  app.use((erro: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[api] erro inesperado', erro);
    res.status(500).json({ erro: 'Erro interno' });
  });

  return app;
}
