/** Contrato mínimo de cache: guarda e lê textos com tempo de expiração. */
export interface Cache {
  get(chave: string): Promise<string | null>;
  set(chave: string, valor: string, ttlSegundos: number): Promise<void>;
}
