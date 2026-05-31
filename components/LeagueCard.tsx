'use client';

import type { League } from '@/types';
import { formatInj, shortenAddress } from '@/lib/injective';

interface Props {
  league: League;
  currentAddress: string | null;
  onJoin: (id: string) => void;
  onSelect: () => void;
  isSelected: boolean;
}

const statusColors: Record<League['status'], string> = {
  open: 'bg-green-500/20 text-green-400 border-green-500/30',
  active: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  finished: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

export function LeagueCard({ league, currentAddress, onJoin, onSelect, isSelected }: Props) {
  const isMember = currentAddress ? league.participants.includes(currentAddress) : false;
  const isFull = league.participants.length >= league.max_participants;

  return (
    <div
      className={`rounded-2xl border p-5 cursor-pointer transition-all ${
        isSelected
          ? 'border-inj-500/70 bg-inj-950/80 shadow-lg shadow-inj-900/30'
          : 'border-inj-800/40 bg-inj-950/40 hover:border-inj-700/60 hover:bg-inj-950/60'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-semibold text-white">{league.name}</h4>
          <p className="text-xs text-slate-500 mt-0.5">by {shortenAddress(league.admin)}</p>
        </div>
        <span
          className={`text-xs px-2.5 py-1 rounded-full border font-medium ${statusColors[league.status]}`}
        >
          {league.status}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center">
          <div className="text-sm font-semibold text-white">{formatInj(league.prize_pool)}</div>
          <div className="text-[10px] text-slate-500">Prize Pool (INJ)</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold text-white">
            {league.participants.length}/{league.max_participants}
          </div>
          <div className="text-[10px] text-slate-500">Players</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-semibold text-white">{formatInj(league.entry_fee)}</div>
          <div className="text-[10px] text-slate-500">Entry (INJ)</div>
        </div>
      </div>

      {currentAddress && league.status === 'open' && !isMember && !isFull && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onJoin(league.id);
          }}
          className="w-full py-2 rounded-lg bg-inj-600/80 hover:bg-inj-600 text-white text-sm font-medium transition-colors"
        >
          Join League
        </button>
      )}

      {isMember && (
        <div className="w-full py-2 text-center text-xs text-inj-400 bg-inj-900/30 rounded-lg">
          Joined
        </div>
      )}

      {isFull && !isMember && (
        <div className="w-full py-2 text-center text-xs text-slate-500 bg-slate-900/30 rounded-lg">
          Full
        </div>
      )}
    </div>
  );
}
