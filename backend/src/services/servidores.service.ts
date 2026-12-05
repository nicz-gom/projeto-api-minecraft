import type { Cache } from '../cache/cache.js';
import type { StatusClient } from '../clients/mcsrvstat.client.js';
import type { StatusServidor } from '../models/servidor.model.js';
import { montarStatusServidor } from '../views/servidor.view.js';

/** Fluxo da consulta: cache → API externa → normalização → grava no cache. */
export class ServidoresService {
  constructor(
    private readonly client: StatusClient,
    private readonly cache: Cache,
    private readonly ttlSegundos: number,
  ) {}

  async consultar(endereco: string): Promise<StatusServidor> {
    const chave = `servidor:${endereco.toLowerCase()}`;

    const emCache = await this.cache.get(chave);
    if (emCache) {
      return { ...(JSON.parse(emCache) as StatusServidor), doCache: true };
    }

    const dados = await this.client.buscarStatus(endereco);
    const status = montarStatusServidor(endereco, dados, new Date());

    await this.cache.set(chave, JSON.stringify(status), this.ttlSegundos);
    return status;
  }
}
