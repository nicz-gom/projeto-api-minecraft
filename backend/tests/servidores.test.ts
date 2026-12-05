import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { MemoryCache } from '../src/cache/memory.cache.js';
import { ErroApiExterna } from '../src/clients/mcsrvstat.client.js';
import type { McsrvstatResposta } from '../src/models/servidor.model.js';

const respostaOnline: McsrvstatResposta = {
  online: true,
  version: '1.21.4',
  icon: 'data:image/png;base64,abc',
  motd: { clean: ['Bem-vindo', 'Segunda linha'] },
  players: { online: 42, max: 100 },
};

// Monta o app com um client falso (sem rede) e o cache em memória (sem Redis).
function montarApp(buscarStatus: (endereco: string) => Promise<McsrvstatResposta>) {
  const client = { buscarStatus: vi.fn(buscarStatus) };
  const app = createApp({ client, cache: new MemoryCache() });
  return { app, client };
}

describe('GET /api/servidores/:endereco', () => {
  it('servidor online → 200 com o formato normalizado', async () => {
    const { app } = montarApp(async () => respostaOnline);

    const resposta = await request(app).get('/api/servidores/hypixel.net');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({
      endereco: 'hypixel.net',
      online: true,
      versao: '1.21.4',
      jogadores: { online: 42, max: 100 },
      motd: 'Bem-vindo\nSegunda linha',
      icone: 'data:image/png;base64,abc',
      doCache: false,
      consultadoEm: expect.any(String),
    });
  });

  it('servidor offline → 200 com online false e campos null', async () => {
    const { app } = montarApp(async () => ({ online: false }));

    const resposta = await request(app).get('/api/servidores/offline.exemplo.com:25565');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toMatchObject({
      endereco: 'offline.exemplo.com:25565',
      online: false,
      versao: null,
      jogadores: null,
      motd: null,
      icone: null,
    });
  });

  it('endereço inválido → 400', async () => {
    const { app, client } = montarApp(async () => respostaOnline);

    const resposta = await request(app).get('/api/servidores/inv%C3%A1lido_servidor!');

    expect(resposta.status).toBe(400);
    expect(resposta.body.erro).toEqual(expect.any(String));
    expect(client.buscarStatus).not.toHaveBeenCalled();
  });

  it('segunda consulta → doCache true e client chamado uma vez', async () => {
    const { app, client } = montarApp(async () => respostaOnline);

    const primeira = await request(app).get('/api/servidores/hypixel.net');
    const segunda = await request(app).get('/api/servidores/HYPIXEL.NET');

    expect(primeira.body.doCache).toBe(false);
    expect(segunda.body.doCache).toBe(true);
    expect(client.buscarStatus).toHaveBeenCalledTimes(1);
  });

  it('API externa falhando → 502', async () => {
    const { app } = montarApp(async () => {
      throw new ErroApiExterna('timeout');
    });
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    const resposta = await request(app).get('/api/servidores/hypixel.net');

    expect(resposta.status).toBe(502);
    expect(resposta.body).toEqual({ erro: 'Não foi possível consultar o servidor agora' });
  });
});
