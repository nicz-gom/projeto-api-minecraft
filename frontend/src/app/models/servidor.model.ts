/** Resposta de GET /api/servidores/:endereco (mesmo formato do backend). */
export interface StatusServidor {
  endereco: string;
  online: boolean;
  versao: string | null;
  jogadores: { online: number; max: number } | null;
  motd: string | null;
  icone: string | null;
  doCache: boolean;
  consultadoEm: string;
}
