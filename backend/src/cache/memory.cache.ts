import type { Cache } from './cache.js';

/** Cache em memória, usado nos testes. Os itens vencidos são descartados na leitura. */
export class MemoryCache implements Cache {
  private readonly itens = new Map<string, { valor: string; expiraEm: number }>();

  async get(chave: string): Promise<string | null> {
    const item = this.itens.get(chave);
    if (!item) return null;

    if (Date.now() >= item.expiraEm) {
      this.itens.delete(chave);
      return null;
    }
    return item.valor;
  }

  async set(chave: string, valor: string, ttlSegundos: number): Promise<void> {
    this.itens.set(chave, { valor, expiraEm: Date.now() + ttlSegundos * 1000 });
  }
}
