'use client';

import type { League, LeaderboardEntry } from '@/types';
import { shortenAddress } from '@/lib/injective';

interface Props {
  league: League;
  entries: LeaderboardEntry[];
  currentAddress: string | null;
  onClose: () => void;
  onDistribute: () => void;
  isAdmin: boolean;
}

const medals = ['🥇', '🥈', '🥉'];

export function Leaderboard({ league, entries, currentAddress, onClose, onDistribute, isAdmin }: Props) {
  return (
    <div className="bg-inj-950/60 border border-inj-800/40 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold text-white">{league.name}</h3>
          <p className="text-xs text-slate-500">Leaderboard</p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && league.status === 'finished' && (
            <button
              onClick={onDistribute}
              className="px-4 py-2 rounded-lg bg-green-600/80 hover:bg-green-600 text-white text-sm font-medium transition-colors"
            >
              Distribute Prizes
            </button>
          )}
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl leading-none">&times;</button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-10 text-slate-500 text-sm">No predictions yet.</div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry, i) => {
            const isSelf = entry.address === currentAddress;
            return (
              <div
                key={entry.address}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-colors ${
                  isSelf ? 'bg-inj-900/60 border border-inj-600/40' : 'bg-inj-950/40 hover:bg-inj-950/60'
                }`}
              >
                <span className="w-6 text-center text-base">
                  {i < 3 ? medals[i] : <span className="text-slate-500 text-sm font-semibold">{entry.rank}</span>}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white font-mono truncate">
                    {shortenAddress(entry.address)}
                    {isSelf && <span className="ml-2 text-xs text-inj-400">(you)</span>}
                  </p>
                  <p className="text-xs text-slate-500">
                    {entry.correct_scores} exact · {entry.correct_outcomes} outcomes
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-inj-300">{entry.points} pts</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
