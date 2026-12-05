import { mcsrvstatRespostaSchema, type McsrvstatResposta } from '../models/servidor.model.js';

// Sem um User-Agent descritivo, a mcsrvstat.us responde 403.
const USER_AGENT = 'painel-status-minecraft/1.0 (github.com/nicz-gom)';
const TIMEOUT_MS = 5000;

/** O que o service precisa de um client. Os testes passam uma versão falsa. */
export interface StatusClient {
  buscarStatus(endereco: string): Promise<McsrvstatResposta>;
}

/** Qualquer falha ao falar com a API externa vira este erro, que o controller traduz para 502. */
export class ErroApiExterna extends Error {}

export class McsrvstatClient implements StatusClient {
  constructor(private readonly baseUrl: string) {}

  async buscarStatus(endereco: string): Promise<McsrvstatResposta> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      // O endereço já foi validado (só letras, números, ".", "-" e ":"), então vai direto na URL.
      const resposta = await fetch(`${this.baseUrl}/${endereco}`, {
        headers: { 'User-Agent': USER_AGENT },
        signal: controller.signal,
      });

      if (resposta.status !== 200) {
        throw new ErroApiExterna(`mcsrvstat.us respondeu com status ${resposta.status}`);
      }

      return mcsrvstatRespostaSchema.parse(await resposta.json());
    } catch (erro) {
      if (erro instanceof ErroApiExterna) throw erro;
      // Timeout (abort), erro de rede ou JSON fora do formato esperado.
      throw new ErroApiExterna('Falha ao consultar a mcsrvstat.us', { cause: erro });
    } finally {
      clearTimeout(timeout);
    }
  }
}
