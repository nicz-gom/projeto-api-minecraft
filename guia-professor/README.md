# Guia do professor

Este guia mostra como subir o projeto e testar tudo em cerca de 10 minutos.

- [Passo a passo](#passo-a-passo): como rodar a aplicação
- [Como usar](#como-usar): o que fazer na tela
- [exemplos.md](exemplos.md): endereços para testar e o que esperar de cada um
- [testar-api.ps1](testar-api.ps1): script que testa a API sozinho e mostra o resultado

## O que o projeto faz

Você digita o endereço de um servidor de Minecraft (ex.: `hypixel.net`) e a página mostra se ele está online, quantos jogadores tem, a versão, a mensagem do servidor (MOTD) e o ícone.

```
Navegador (Angular)  →  API (Express)  →  Redis (cache de 5 min)
                                       →  mcsrvstat.us (API pública)
```

## Passo a passo

### 1. Instale os pré-requisitos (só na primeira vez)

| Programa | Para quê | Como conferir |
| --- | --- | --- |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | roda a API e o Redis | `docker --version` |
| [Node.js 22 ou superior](https://nodejs.org/) | roda o frontend | `node --version` |
| Git | baixa o projeto | `git --version` |

### 2. Baixe o projeto

```powershell
git clone https://github.com/nicz-gom/projeto-api-minecraft.git
cd projeto-api-minecraft
```

### 3. Abra o Docker Desktop

Abra o programa e espere aparecer **Engine running** no canto inferior esquerdo.

> Se pular este passo, o próximo comando dá o erro `failed to connect to the docker API`.

### 4. Suba a API e o Redis (terminal 1)

```powershell
docker compose up --build
```

A primeira vez demora 1 a 2 minutos. Está pronto quando aparecer:

```
api-1  | [api] rodando em http://localhost:3000
```

Deixe esse terminal aberto.

### 5. Suba o frontend (terminal 2)

Abra **outro** terminal na pasta do projeto:

```powershell
cd frontend
npm install
npm start
```

Está pronto quando aparecer `Local: http://localhost:4200/`.

> Se a porta 4200 estiver ocupada, use `npm start -- --port 4201` e abra `http://localhost:4201`.

### 6. Abra no navegador

Acesse **http://localhost:4200**.

## Como usar

1. Digite o endereço de um servidor no campo (ex.: `play.cubecraft.net`).
2. Clique em **Consultar** ou aperte **Enter**.
3. Veja o card com:
   - o ícone do servidor (ou um ícone padrão, se ele não tiver);
   - o selo **Online** (verde) ou **Offline** (vermelho);
   - a versão e os jogadores no formato `online / máximo`;
   - o MOTD, a mensagem que o servidor mostra na lista do jogo.
4. Consulte **o mesmo endereço de novo**: aparece o selo **resultado em cache**, porque a resposta veio do Redis em vez da API externa.
5. Sem saber o que digitar? Clique no atalho **hypixel.net**, abaixo do campo.

Veja mais exemplos, com o resultado esperado de cada um, em [exemplos.md](exemplos.md).

## Testar a API sem o navegador

Com o passo 4 rodando, abra um terminal na pasta do projeto e rode:

```powershell
powershell -ExecutionPolicy Bypass -File guia-professor\testar-api.ps1
```

O script faz as consultas dos exemplos e mostra se cada uma deu o resultado esperado.

## Rodar os testes automatizados

Não precisa de Docker nem de internet: os testes usam versões falsas da API externa e do cache.

```powershell
cd backend
npm install
npm test
```

O esperado é `Tests  5 passed (5)`.

## Desligar tudo

1. Aperte `Ctrl+C` nos dois terminais.
2. Na pasta do projeto, rode:

```powershell
docker compose down
```

## Problemas comuns

| Mensagem | O que fazer |
| --- | --- |
| `failed to connect to the docker API` | Abra o Docker Desktop e espere o **Engine running** (passo 3). |
| `ports are not available ... 3000` | Outro programa está usando a porta 3000. Feche-o e rode `docker compose up` de novo. |
| `Port 4200 is already in use` | Use `npm start -- --port 4201`. |
| A página mostra "Não foi possível falar com a API" | O terminal 1 (passo 4) não está rodando. |
