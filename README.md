# Albion Sigma — Player Tracker & Killboard

Aplicação web moderna em **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS** e **Prisma + SQLite**, inspirada no clássico **Sigma / AlbionDB** de Albion Online.

- **Portal Estático (GitHub Pages / Embed Google Sites):** https://deeweiss7.github.io/albion-sigma/
- **Deploy Full-Stack (1 clique na Vercel):** https://vercel.com/new/clone?repository-url=https://github.com/deeweiss7/albion-sigma

## O que significa Sigma (`Σ` / `σ` / `6σ`)?

- **Legado em Albion Online:** O antigo projeto **Sigma** (dashboards estilo AlbionDB) rastreava estatísticas de jogadores, K/D Ratio e histórico de guildas. Ficou inativo após mudanças e limites da API da Sandbox Interactive.
- **`Σ` (Somatório):** Agrega Kill Fame, Death Fame, PvE (Royal, Outlands, Avalon), Gathering por recurso, Crafting e snapshots em um painel único.
- **`σ` (Desvio-Padrão):** Identifica *outliers* de performance em ZvZ/CTA e anomalias de OPSEC (guild-hopping, alts sem histórico).
- **`6σ` (Six Sigma):** Disciplina operacional aplicada ao ERP de guildas (**DWG Alliance OS** — Lootsplit, Regear, Recrutamento Anti-Spy e Canary).

## Recursos

- **Proxy Multi-Servidor Anti-CORS (`/api/player/...`)**:
  - Americas (West): `https://gameinfo.albiononline.com/api/gameinfo`
  - Europe (Amsterdam): `https://gameinfo-ams.albiononline.com/api/gameinfo`
  - Asia (Singapore): `https://gameinfo-sgp.albiononline.com/api/gameinfo`
  - Render de Ícones de Itens: `https://render.albiononline.com/v1/item/{ItemType}.png`
- **Cache em 2 Camadas (L1 Memória + L2 SQLite)** com fallback automático para cache local caso a API oficial da Sandbox Interactive esteja lenta, em manutenção ou com rate-limit.
- **Dashboard de Fama Completo**: Total Fame, Kill Fame, Death Fame, K/D Fame Ratio, PvE (Royal, Outlands, Avalon, Hellgate, Mists, Corrupted), Gathering por recurso (Fiber, Hide, Ore, Rock, Wood) e Crafting/Economia.
- **Análise de Armas & Builds**: Ranking automático inferido dos arrays `/kills` e `/deaths`, com taxa de vitória, média de IP e peças mais utilizadas.
- **Histórico de Guildas (Snapshots SQLite/Prisma)**: Salva automaticamente um snapshot de perfil (`playerId`, `nickname`, `guildId`, `guildName`, `allianceName`, `totalFame`, `timestamp`) a cada consulta, construindo linha do tempo de guildas e gráfico de evolução de fama.
- **Feed de Combate Recente**: Kills e Deaths exibindo os 7 slots de equipamento de ambos os jogadores (`MainHand`, `OffHand`, `Head`, `Armor`, `Shoes`, `Cape`, `Mount`) e fama ganha/perdida.

## Como Incorporar no Google Sites

No **Google Sites**, clique em **Inserir → Incorporar → Por URL** e cole:
`https://deeweiss7.github.io/albion-sigma/`

## Como Executar Localmente

```bash
npm install
npx prisma db push
npm run dev
```

Acesse `http://localhost:3000` e experimente buscar por `deeweiss7` no servidor **Americas**.
