import type { McsrvstatResposta, StatusServidor } from '../models/servidor.model.js';

/** Transforma a resposta da mcsrvstat.us no formato da nossa API. */
export function montarStatusServidor(
  endereco: string,
  dados: McsrvstatResposta,
  consultadoEm: Date,
): StatusServidor {
  // Offline: a API externa não manda os detalhes, então tudo fica null.
  const online = dados.online;
  const linhasMotd = online ? (dados.motd?.clean ?? []) : [];

  return {
    endereco,
    online,
    versao: (online && dados.version) || null,
    jogadores: (online && dados.players) || null,
    motd: linhasMotd.length > 0 ? linhasMotd.join('\n') : null,
    icone: (online && dados.icon) || null,
    doCache: false,
    consultadoEm: consultadoEm.toISOString(),
  };
}
