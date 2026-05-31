'use client';

import { useState, useEffect } from 'react';
import { WalletButton } from '@/components/WalletButton';
import { LeagueCard } from '@/components/LeagueCard';
import { CreateLeagueModal } from '@/components/CreateLeagueModal';
import { Leaderboard } from '@/components/Leaderboard';
import { useWalletContext } from '@/app/providers';
import { useLeague } from '@/hooks/useLeague';
import type { League } from '@/types';

export default function HomePage() {
  const wallet = useWalletContext();
  const league = useLeague(wallet.injectiveAddress);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedLeague, setSelectedLeague] = useState<League | null>(null);

  useEffect(() => {
    league.fetchLeagues();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet.isConnected]);

  useEffect(() => {
    if (selectedLeague) {
      league.fetchLeaderboard(selectedLeague.id);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLeague?.id]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0f1e] via-[#0d1530] to-[#0a0f1e]">
      {/* Header */}
      <header className="border-b border-inj-900/50 bg-[#0a0f1e]/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-inj-500 to-inj-700 flex items-center justify-center font-bold text-white text-sm">
              IJ
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">InjMatch</h1>
              <p className="text-xs text-inj-400">World Cup Prediction League</p>
            </div>
          </div>
          <WalletButton />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-10">
        {/* Hero */}
        <section className="text-center py-12">
          <div className="inline-flex items-center gap-2 bg-inj-900/40 border border-inj-700/50 rounded-full px-4 py-1.5 text-sm text-inj-300 mb-4">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Live on Injective Testnet
          </div>
          <h2 className="text-5xl font-extrabold text-white mb-4 tracking-tight">
            Predict. Compete.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-inj-400 to-inj-200">Win INJ.</span>
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto mb-8">
            Create prediction leagues, challenge friends, submit match score predictions, and earn INJ tokens — all on-chain via CosmWasm smart contracts.
          </p>
          {wallet.isConnected ? (
            <button
              onClick={() => setShowCreate(true)}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-inj-500 to-inj-700 text-white font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-inj-900/50"
            >
              Create League
            </button>
          ) : (
            <p className="text-slate-500 text-sm">Connect your Keplr wallet to get started</p>
          )}
        </section>

        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Active Leagues', value: league.leagues.filter((l) => l.status === 'active').length },
            { label: 'Open Leagues', value: league.leagues.filter((l) => l.status === 'open').length },
            { label: 'Total Players', value: league.leagues.reduce((a, l) => a + l.participants.length, 0) },
            { label: 'Network', value: 'Testnet' },
          ].map((stat) => (
            <div key={stat.label} className="bg-inj-950/60 border border-inj-800/40 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Leagues grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Leagues</h3>
            {wallet.isConnected && (
              <button
                onClick={() => league.fetchLeagues()}
                className="text-sm text-inj-400 hover:text-inj-200 transition-colors"
              >
                Refresh
              </button>
            )}
          </div>

          {league.loading && (
            <div className="text-center py-12 text-slate-500">Loading leagues...</div>
          )}

          {!league.loading && league.leagues.length === 0 && (
            <div className="text-center py-16 border border-dashed border-inj-800/40 rounded-2xl">
              <p className="text-slate-400">No leagues yet.</p>
              {wallet.isConnected && (
                <button
                  onClick={() => setShowCreate(true)}
                  className="mt-3 text-inj-400 hover:text-inj-200 text-sm underline"
                >
                  Create the first league
                </button>
              )}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {league.leagues.map((l) => (
              <LeagueCard
                key={l.id}
                league={l}
                currentAddress={wallet.injectiveAddress}
                onJoin={(id) => league.joinLeague(id, l.entry_fee)}
                onSelect={() => setSelectedLeague(l)}
                isSelected={selectedLeague?.id === l.id}
              />
            ))}
          </div>
        </section>

        {/* Leaderboard panel */}
        {selectedLeague && (
          <section>
            <Leaderboard
              league={selectedLeague}
              entries={league.leaderboard}
              currentAddress={wallet.injectiveAddress}
              onClose={() => setSelectedLeague(null)}
              onDistribute={() => league.distributePrizes(selectedLeague.id)}
              isAdmin={selectedLeague.admin === wallet.injectiveAddress}
            />
          </section>
        )}
      </main>

      {/* Create League Modal */}
      {showCreate && (
        <CreateLeagueModal
          onClose={() => setShowCreate(false)}
          onCreate={async (data) => {
            await league.createLeague(data);
            setShowCreate(false);
          }}
          loading={league.loading}
        />
      )}
    </div>
  );
}
