'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  WalletStrategy,
  Wallet,
} from '@injectivelabs/wallet-ts';
import {
  getInjectiveAddress,
} from '@injectivelabs/sdk-ts';
import { CHAIN_ID, bankApi, INJ_DENOM, formatInj } from '@/lib/injective';
import type { WalletState } from '@/types';

let walletStrategy: WalletStrategy | null = null;

function getWalletStrategy(): WalletStrategy {
  if (!walletStrategy) {
    walletStrategy = new WalletStrategy({
      chainId: CHAIN_ID,
      wallet: Wallet.Keplr,
    });
  }
  return walletStrategy;
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    address: null,
    injectiveAddress: null,
    balance: null,
    status: 'idle',
    error: null,
  });

  const fetchBalance = useCallback(async (injAddress: string) => {
    try {
      const balance = await bankApi.fetchBalance({
        accountAddress: injAddress,
        denom: INJ_DENOM,
      });
      setState((s) => ({
        ...s,
        balance: formatInj(balance.amount),
      }));
    } catch {
      setState((s) => ({ ...s, balance: '0.0000' }));
    }
  }, []);

  const connect = useCallback(async () => {
    setState((s) => ({ ...s, status: 'connecting', error: null }));
    try {
      const strategy = getWalletStrategy();
      const addresses = await strategy.getAddresses();
      if (!addresses || addresses.length === 0) {
        throw new Error('No addresses returned from wallet');
      }
      const ethAddress = addresses[0];
      const injAddress = getInjectiveAddress(ethAddress);
      setState({
        address: ethAddress,
        injectiveAddress: injAddress,
        balance: null,
        status: 'connected',
        error: null,
      });
      await fetchBalance(injAddress);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to connect wallet';
      setState({ address: null, injectiveAddress: null, balance: null, status: 'error', error: msg });
    }
  }, [fetchBalance]);

  const disconnect = useCallback(async () => {
    try {
      const strategy = getWalletStrategy();
      await strategy.disconnect();
    } catch {
      // ignore
    }
    walletStrategy = null;
    setState({ address: null, injectiveAddress: null, balance: null, status: 'idle', error: null });
  }, []);

  const refreshBalance = useCallback(() => {
    if (state.injectiveAddress) {
      fetchBalance(state.injectiveAddress);
    }
  }, [state.injectiveAddress, fetchBalance]);

  // Attempt to restore session on mount
  useEffect(() => {
    const restored = localStorage.getItem('inj_wallet_connected');
    if (restored === '1') {
      connect();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state.status === 'connected') {
      localStorage.setItem('inj_wallet_connected', '1');
    } else if (state.status === 'idle') {
      localStorage.removeItem('inj_wallet_connected');
    }
  }, [state.status]);

  return {
    ...state,
    connect,
    disconnect,
    refreshBalance,
    isConnected: state.status === 'connected',
    isConnecting: state.status === 'connecting',
  };
}
