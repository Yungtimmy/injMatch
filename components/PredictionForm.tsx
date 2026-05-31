'use client';

import { useState } from 'react';
import type { SubmitPredictionMsg } from '@/types';

interface Props {
  leagueId: string;
  matchId?: string;
  onSubmit: (msg: SubmitPredictionMsg) => Promise<void>;
  loading: boolean;
}

const WORLD_CUP_MATCHES = [
  { id: 'group_a_1', home: 'Qatar', away: 'Ecuador' },
  { id: 'group_b_1', home: 'England', away: 'Iran' },
  { id: 'group_c_1', home: 'Argentina', away: 'Saudi Arabia' },
  { id: 'group_d_1', home: 'France', away: 'Australia' },
  { id: 'group_e_1', home: 'Spain', away: 'Costa Rica' },
  { id: 'group_f_1', home: 'Belgium', away: 'Canada' },
  { id: 'group_g_1', home: 'Brazil', away: 'Serbia' },
  { id: 'group_h_1', home: 'Portugal', away: 'Ghana' },
];

export function PredictionForm({ leagueId, onSubmit, loading }: Props) {
  const [selectedMatch, setSelectedMatch] = useState(WORLD_CUP_MATCHES[0].id);
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [err, setErr] = useState('');
  const [success, setSuccess] = useState(false);

  const match = WORLD_CUP_MATCHES.find((m) => m.id === selectedMatch)!;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setSuccess(false);
    try {
      await onSubmit({
        league_id: leagueId,
        match_id: selectedMatch,
        home_score: homeScore,
        away_score: awayScore,
      });
      setSuccess(true);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to submit');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-5 bg-inj-950/40 border border-inj-800/40 rounded-2xl">
      <h4 className="font-semibold text-white">Submit Prediction</h4>

      <div>
        <label className="block text-sm text-slate-300 mb-1">Match</label>
        <select
          value={selectedMatch}
          onChange={(e) => setSelectedMatch(e.target.value)}
          className="w-full bg-inj-950 border border-inj-700/50 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-inj-500"
        >
          {WORLD_CUP_MATCHES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.home} vs {m.away}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 text-center">
          <p className="text-xs text-slate-400 mb-1">{match.home}</p>
          <input
            type="number"
            min="0"
            max="20"
            value={homeScore}
            onChange={(e) => setHomeScore(Number(e.target.value))}
            className="w-20 bg-inj-950 border border-inj-700/50 rounded-lg px-3 py-2 text-white text-lg font-bold text-center focus:outline-none focus:border-inj-500"
          />
        </div>
        <span className="text-slate-500 font-bold">&#8211;</span>
        <div className="flex-1 text-center">
          <p className="text-xs text-slate-400 mb-1">{match.away}</p>
          <input
            type="number"
            min="0"
            max="20"
            value={awayScore}
            onChange={(e) => setAwayScore(Number(e.target.value))}
            className="w-20 bg-inj-950 border border-inj-700/50 rounded-lg px-3 py-2 text-white text-lg font-bold text-center focus:outline-none focus:border-inj-500"
          />
        </div>
      </div>

      {err && <p className="text-sm text-red-400">{err}</p>}
      {success && <p className="text-sm text-green-400">Prediction submitted!</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-lg bg-inj-600/80 hover:bg-inj-600 text-white text-sm font-medium disabled:opacity-50 transition-colors"
      >
        {loading ? 'Submitting...' : 'Submit Prediction'}
      </button>
    </form>
  );
}
