import React from "react";
import { Navbar } from "@/components/Navbar";
import { PlayerDashboard } from "@/components/PlayerDashboard";
import { validateServer } from "@/lib/albion-api";

export const dynamic = "force-dynamic";

export default async function PlayerProfilePage({
  params,
}: {
  params: Promise<{ server: string; playerId: string }>;
}) {
  const { server: rawServer, playerId: rawPlayerId } = await params;
  const server = validateServer(rawServer);
  const playerId = decodeURIComponent(rawPlayerId);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar compactSearch defaultServer={server} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        <PlayerDashboard server={server} playerId={playerId} />
      </main>

      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4">
          Albion Sigma • Player Tracker &amp; Killboard • Snapshots salvos
          localmente via Prisma + SQLite.
        </div>
      </footer>
    </div>
  );
}
