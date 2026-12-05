import type { Request, Response } from 'express';
import { ErroApiExterna } from '../clients/mcsrvstat.client.js';
import { enderecoSchema } from '../models/servidor.model.js';
import type { ServidoresService } from '../services/servidores.service.js';

export class ServidoresController {
  constructor(private readonly service: ServidoresService) {}

  // Arrow function para manter o "this" quando o método é passado direto para o router.
  consultar = async (req: Request<{ endereco: string }>, res: Response): Promise<void> => {
    const validacao = enderecoSchema.safeParse(req.params.endereco);
    if (!validacao.success) {
      res.status(400).json({ erro: validacao.error.issues[0].message });
      return;
    }

    try {
      res.json(await this.service.consultar(validacao.data));
    } catch (erro) {
      if (!(erro instanceof ErroApiExterna)) throw erro;

      console.warn(`[api] ${erro.message}`, erro.cause ?? '');
      res.status(502).json({ erro: 'Não foi possível consultar o servidor agora' });
    }
  };
}
