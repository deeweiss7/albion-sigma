import React, { Suspense } from "react";
import { Crosshair, Database, ShieldCheck, Swords } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SearchHero } from "@/components/SearchHero";

function SearchHeroFallback() {
  return (
    <div className="h-52 animate-pulse rounded-2xl border border-slate-800/80 bg-slate-900/70" />
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Hero Title */}
        <section className="mx-auto mb-10 max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
            <span className="font-mono text-sm">Σ</span>
            <span>Inspirado no Clássico Sigma • AlbionDB</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight text-slate-50 sm:text-5xl">
            Inteligência PvP &amp;{" "}
            <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 bg-clip-text text-transparent">
              Killboard Tracker
            </span>{" "}
            para Albion Online
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Consulte fama detalhada (PvP, PvE, Coleta e Crafting), inferência
            automática de armas e builds, histórico de guildas com snapshots em
            SQLite e feed completo de equipamentos nos servidores Americas,
            Europe e Asia.
          </p>
        </section>

        {/* Interactive Search & Recent Tracked Players */}
        <Suspense fallback={<SearchHeroFallback />}>
          <SearchHero />
        </Suspense>

        {/* Feature Highlights */}
        <section className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10">
              <Swords className="h-4 w-4 text-rose-400" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-100">
              Proxy Multi-Servidor
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Rotas internas Next.js contornando CORS com cache em memória +
              SQLite para Americas, Europe e Asia.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10">
              <Crosshair className="h-4 w-4 text-amber-400" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-100">
              Ranking de Armas &amp; Builds
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Processamento automático de kills e deaths com taxa de vitória,
              média de IP e ícones oficiais renderizados.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
              <Database className="h-4 w-4 text-emerald-400" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-100">
              Snapshots de Guildas
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Persistência local com Prisma + SQLite a cada consulta, montando
              linha do tempo de guildas e evolução de fama.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/55 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10">
              <ShieldCheck className="h-4 w-4 text-sky-400" />
            </div>
            <h3 className="mt-3 text-sm font-bold text-slate-100">
              Resiliência a Manutenções
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Fallback automático para cache local e último snapshot caso a API
              oficial da Sandbox Interactive oscile.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl px-4">
          Albion Sigma • Dados fornecidos pela API pública de Killboard da
          Sandbox Interactive GmbH (GameInfo &amp; Render Service).
        </div>
      </footer>
    </div>
  );
}
