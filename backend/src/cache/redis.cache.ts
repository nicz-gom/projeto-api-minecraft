import { Redis } from 'ioredis';
import type { Cache } from './cache.js';

/**
 * Cache no Redis. Se o Redis estiver fora do ar, nada quebra:
 * `get` devolve null, `set` não faz nada, e só registramos um aviso no log.
 */
export class RedisCache implements Cache {
  private readonly redis: Redis;
  private avisouQueCaiu = false;

  constructor(url: string) {
    this.redis = new Redis(url, {
      // Sem conexão, os comandos falham na hora em vez de ficar numa fila esperando o Redis voltar.
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
    });

    // O ioredis tenta reconectar sozinho. Avisamos uma vez por queda para não poluir o log.
    this.redis.on('error', (erro) => this.avisar(erro));
    this.redis.on('ready', () => {
      if (this.avisouQueCaiu) console.info('[cache] Redis conectado de novo');
      this.avisouQueCaiu = false;
    });
  }

  async get(chave: string): Promise<string | null> {
    try {
      return await this.redis.get(chave);
    } catch (erro) {
      this.avisar(erro);
      return null;
    }
  }

  async set(chave: string, valor: string, ttlSegundos: number): Promise<void> {
    try {
      await this.redis.set(chave, valor, 'EX', ttlSegundos);
    } catch (erro) {
      this.avisar(erro);
    }
  }

  private avisar(erro: unknown): void {
    if (this.avisouQueCaiu) return;
    this.avisouQueCaiu = true;
    // Conexão recusada chega sem "message", só com o "code" (ex.: ECONNREFUSED).
    const mensagem =
      erro instanceof Error ? erro.message || (erro as NodeJS.ErrnoException).code || erro.name : String(erro);
    console.warn(`[cache] Redis indisponível, seguindo sem cache (${mensagem})`);
  }
}
