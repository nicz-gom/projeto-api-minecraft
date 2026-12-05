# Exemplos para testar

Digite cada endereço na página (http://localhost:4200) ou use os comandos da segunda parte.

> Os números de jogadores e as versões mudam o tempo todo: são dados ao vivo dos servidores.

## Na página

| # | Digite | O que acontece | O que demonstra |
| --- | --- | --- | --- |
| 1 | `hypixel.net` | Card **Online**, com ícone, versão, jogadores (dezenas de milhares) e MOTD em duas linhas | Consulta normal |
| 2 | `hypixel.net` (de novo) | Mesmo card, agora com o selo **resultado em cache** | Cache no Redis |
| 3 | `HYPIXEL.NET` | Também vem do cache | A chave do cache ignora maiúsculas |
| 4 | `play.cubecraft.net` | Card **Online**, com outro ícone e outros números | Outro servidor real |
| 5 | `mc.hypixel.net:25565` | Card **Online** | Endereço com porta |
| 6 | `servidor-que-nao-existe.exemplo.com` | Card **Offline** com o ícone padrão, sem versão nem jogadores | Servidor fora do ar devolve 200 com `online: false` |
| 7 | `servidor inválido!` | Mensagem de erro em vermelho: *Endereço inválido...* | Validação com Zod (erro 400) |
| 8 | `play.exemplo.com:99999` | Mesma mensagem de erro | A porta precisa estar entre 1 e 65535 |

## Demonstração: o Redis caindo

Mostra que a aplicação continua funcionando mesmo sem o cache.

1. Com tudo rodando, abra um terceiro terminal na pasta do projeto e rode:
   ```powershell
   docker compose stop redis
   ```
2. Consulte `hypixel.net` duas vezes na página. Funciona, mas o selo de cache não aparece mais.
3. No terminal da API aparece o aviso:
   ```
   [cache] Redis indisponível, seguindo sem cache (...)
   ```
4. Religue o Redis:
   ```powershell
   docker compose start redis
   ```
   No terminal da API aparece `[cache] Redis conectado de novo`.

## Direto na API (PowerShell)

Com a API rodando (`docker compose up`):

```powershell
# Saúde da API
Invoke-RestMethod http://localhost:3000/api/health

# Servidor online
Invoke-RestMethod http://localhost:3000/api/servidores/hypixel.net

# Servidor offline
Invoke-RestMethod http://localhost:3000/api/servidores/servidor-que-nao-existe.exemplo.com

# Endereço inválido (mostra o status 400 e a mensagem)
curl.exe -i "http://localhost:3000/api/servidores/servidor%20inv%C3%A1lido!"
```

### Resposta de um servidor online

```json
{
  "endereco": "play.cubecraft.net",
  "online": true,
  "versao": "We support: 1.20-1.21",
  "jogadores": { "online": 754, "max": 5000 },
  "motd": "CubeCraft Games\nNEW: ...",
  "icone": "data:image/png;base64,iVBORw0KGgo...",
  "doCache": false,
  "consultadoEm": "2026-12-05T00:45:00.000Z"
}
```

### Resposta de um servidor offline

```json
{
  "endereco": "servidor-que-nao-existe.exemplo.com",
  "online": false,
  "versao": null,
  "jogadores": null,
  "motd": null,
  "icone": null,
  "doCache": false,
  "consultadoEm": "2026-12-05T00:45:00.000Z"
}
```

### Resposta de um endereço inválido (status 400)

```json
{ "erro": "Endereço inválido. Use algo como hypixel.net ou play.exemplo.com:25565" }
```

### Resposta quando a API externa falha (status 502)

```json
{ "erro": "Não foi possível consultar o servidor agora" }
```

Esse caso é difícil de provocar na mão, mas está coberto pelos testes automatizados (`cd backend; npm test`).
