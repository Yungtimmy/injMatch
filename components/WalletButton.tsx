'use client';

import { useWalletContext } from '@/app/providers';
import { shortenAddress } from '@/lib/injective';

export function WalletButton() {
  const { isConnected, isConnecting, injectiveAddress, balance, connect, disconnect, error } =
    useWalletContext();

  if (isConnected && injectiveAddress) {
    return (
      <div className="flex items-center gap-3">
        <div className="hidden md:flex flex-col items-end">
          <span className="text-xs text-slate-400 font-mono">{shortenAddress(injectiveAddress)}</span>
          {balance !== null && (
            <span className="text-xs text-inj-300 font-medium">{balance} INJ</span>
          )}
        </div>
        <button
          onClick={disconnect}
          className="px-4 py-2 rounded-lg border border-inj-700/60 text-inj-300 text-sm hover:bg-inj-900/40 transition-colors"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={connect}
        disabled={isConnecting}
        className="px-5 py-2 rounded-lg bg-gradient-to-r from-inj-500 to-inj-700 text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
      >
        {isConnecting ? 'Connecting...' : 'Connect Keplr'}
      </button>
      {error && <p className="text-xs text-red-400 max-w-[200px] text-right">{error}</p>}
    </div>
  );
}
