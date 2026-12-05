# Painel de Status de Servidores Minecraft

[![CI](https://github.com/nicz-gom/projeto-api-minecraft/actions/workflows/ci.yml/badge.svg)](https://github.com/nicz-gom/projeto-api-minecraft/actions/workflows/ci.yml)

Aplicação full stack pequena: você digita o endereço de um servidor de Minecraft (Java) e vê se ele está online, quantos jogadores tem, a versão, o MOTD e o ícone.

O backend consulta a API pública [mcsrvstat.us](https://mcsrvstat.us), guarda o resultado em cache no Redis por 5 minutos e devolve uma resposta simplificada para o front.

> **Professor:** o passo a passo para rodar e os exemplos para testar estão em [guia-professor/](guia-professor/README.md).

<!-- Coloque aqui o print da tela -->
![Print da tela](docs/print.png)

## Stack

- **Backend:** Node.js 22+, TypeScript (strict), Express, Zod, ioredis
- **Frontend:** Angular 21 (standalone components, signals, HttpClient), CSS puro
- **Infra:** Docker, Docker Compose, Redis
- **Testes:** Vitest + Supertest
- **CI:** GitHub Actions

## Como funciona

```mermaid
flowchart LR
    A[Angular] -->|/api/servidores/:endereco| B[API Express]
    B -->|1. procura| C[(Redis - cache 5 min)]
    B -->|2. se não achou| D[mcsrvstat.us]
```

O backend é organizado em camadas (MVC):

| Pasta | Papel |
| --- | --- |
| `routes/` | liga a URL ao controller |
| `controllers/` | valida o endereço e traduz erros em 400 ou 502 |
| `services/` | fluxo da consulta: cache → API externa → normalização |
| `clients/` | única parte que conhece a mcsrvstat.us (timeout de 5 s, User-Agent) |
| `models/` | schemas Zod e tipos |
| `views/` | monta o JSON de resposta no nosso formato |
| `cache/` | interface `Cache` com versões em memória (testes) e Redis |

Se o Redis cair, a API continua respondendo sem cache e só registra um aviso no log.

## Como rodar

Pré-requisitos: Docker e Node.js 22 ou superior.

```bash
# API + Redis
docker compose up --build

# Em outro terminal: frontend (http://localhost:4200)
cd frontend && npm install && npm start
```

O `ng serve` usa o `proxy.conf.json` para mandar as chamadas `/api` para `http://localhost:3000`.

Para rodar a API fora do Docker:

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

## Exemplo

```http
GET /api/servidores/hypixel.net
```

```json
{
  "endereco": "hypixel.net",
  "online": true,
  "versao": "Requires MC 1.8 / 1.21",
  "jogadores": { "online": 23388, "max": 200000 },
  "motd": "Hypixel Network [1.8/26.3]\nHOLIDAY SALE",
  "icone": "data:image/png;base64,...",
  "doCache": false,
  "consultadoEm": "2026-12-05T00:20:46.793Z"
}
```

| Situação | Status | Corpo |
| --- | --- | --- |
| Servidor offline | 200 | `online: false` e `versao`, `jogadores`, `motd`, `icone` como `null` |
| Endereço inválido | 400 | `{ "erro": "Endereço inválido. ..." }` |
| API externa fora do ar ou lenta | 502 | `{ "erro": "Não foi possível consultar o servidor agora" }` |

Também existe `GET /api/health`, que responde `{ "status": "ok" }`.

## Testes

```bash
cd backend
npm test
```

Os testes trocam o client da mcsrvstat.us por um falso e usam o cache em memória, então rodam sem rede e sem Redis. Eles cobrem: servidor online, servidor offline, endereço inválido, segunda consulta vindo do cache e falha da API externa.
