'use client';

import { useState } from 'react';
import type { CreateLeagueMsg } from '@/types';
import { toRawInj } from '@/lib/injective';

interface Props {
  onClose: () => void;
  onCreate: (data: CreateLeagueMsg) => Promise<void>;
  loading: boolean;
}

export function CreateLeagueModal({ onClose, onCreate, loading }: Props) {
  const [name, setName] = useState('');
  const [entryFeeInj, setEntryFeeInj] = useState('1');
  const [maxParticipants, setMaxParticipants] = useState(10);
  const [err, setErr] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    if (!name.trim()) { setErr('League name is required'); return; }
    if (maxParticipants < 2) { setErr('Minimum 2 participants'); return; }
    try {
      await onCreate({
        name: name.trim(),
        entry_fee: toRawInj(entryFeeInj),
        max_participants: maxParticipants,
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Transaction failed');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#0d1530] border border-inj-800/50 rounded-2xl shadow-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Create League</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-300 mb-1">League Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. World Cup 2026 Squad"
              className="w-full bg-inj-950/60 border border-inj-700/50 rounded-lg px-3 py-2.5 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-inj-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Entry Fee (INJ)</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={entryFeeInj}
              onChange={(e) => setEntryFeeInj(e.target.value)}
              className="w-full bg-inj-950/60 border border-inj-700/50 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-inj-500"
            />
            <p className="text-xs text-slate-500 mt-1">Set to 0 for a free league</p>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Max Participants</label>
            <input
              type="number"
              min="2"
              max="100"
              value={maxParticipants}
              onChange={(e) => setMaxParticipants(Number(e.target.value))}
              className="w-full bg-inj-950/60 border border-inj-700/50 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-inj-500"
            />
          </div>

          {err && <p className="text-sm text-red-400">{err}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-inj-700/50 text-slate-300 text-sm hover:bg-inj-900/30 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-inj-500 to-inj-700 text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {loading ? 'Creating...' : 'Create League'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
