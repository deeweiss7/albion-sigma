"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Search, Shield, Swords } from "lucide-react";
import type { AlbionServer } from "@/lib/types";

const SERVERS: { id: AlbionServer; label: string; short: string }[] = [
  { id: "americas", label: "Americas", short: "AM" },
  { id: "europe", label: "Europe", short: "EU" },
  { id: "asia", label: "Asia", short: "AS" },
];

interface NavbarProps {
  compactSearch?: boolean;
  defaultServer?: AlbionServer;
}

export function Navbar({
  compactSearch = false,
  defaultServer = "americas",
}: NavbarProps) {
  const router = useRouter();
  const [server, setServer] = useState<AlbionServer>(defaultServer);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);

  const handleQuickSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    setSearching(true);
    try {
      const res = await fetch(
        `/api/player/search?q=${encodeURIComponent(trimmed)}&server=${server}`
      );
      if (res.ok) {
        const data = await res.json();
        const exact = (data.players ?? []).find(
          (p: { name: string }) =>
            p.name.toLowerCase() === trimmed.toLowerCase()
        );
        const first = exact ?? data.players?.[0];
        if (first?.id) {
          router.push(`/player/${server}/${encodeURIComponent(first.id)}`);
          setQuery("");
          return;
        }
      }
      router.push(
        `/?q=${encodeURIComponent(trimmed)}&server=${encodeURIComponent(server)}`
      );
    } finally {
      setSearching(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 transition-opacity hover:opacity-95"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/40 bg-gradient-to-br from-amber-500/20 via-amber-600/10 to-slate-900 shadow-[0_0_20px_rgba(245,158,11,0.18)]">
            <span className="font-mono text-lg font-black tracking-tighter text-amber-400">
              Σ
            </span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold tracking-wider text-slate-100">
                ALBION
              </span>
              <span className="text-sm font-extrabold tracking-wider text-amber-400">
                SIGMA
              </span>
            </div>
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">
              Player Tracker &amp; Killboard
            </span>
          </div>
        </Link>

        {compactSearch && (
          <form
            onSubmit={handleQuickSearch}
            className="hidden max-w-md flex-1 items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 p-1 focus-within:border-amber-500/50 md:flex"
          >
            <select
              aria-label="Selecionar servidor"
              value={server}
              onChange={(e) => setServer(e.target.value as AlbionServer)}
              className="rounded-md bg-slate-950 px-2 py-1.5 text-xs font-semibold text-amber-400 outline-none"
            >
              {SERVERS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.short}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar nick (ex: deeweiss7)..."
              className="w-full bg-transparent px-2 py-1 text-xs text-slate-100 placeholder-slate-500 outline-none"
            />
            <button
              type="submit"
              disabled={searching || query.trim().length < 2}
              className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
            >
              <Search className="h-3.5 w-3.5" />
              <span>{searching ? "..." : "Ir"}</span>
            </button>
          </form>
        )}

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-slate-800 bg-slate-900/70 px-3 py-1 text-xs text-slate-300 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <Globe className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-medium">AM • EU • AS</span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-500/40 hover:text-amber-400"
          >
            <Swords className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">Nova Busca</span>
            <Shield className="h-3.5 w-3.5 sm:hidden" />
          </Link>
        </div>
      </div>
    </header>
  );
}
