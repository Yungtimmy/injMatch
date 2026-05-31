'use client';

import { useState, useCallback } from 'react';
import {
  ChainGrpcWasmApi,
} from '@injectivelabs/sdk-ts';
import { WalletStrategy, Wallet } from '@injectivelabs/wallet-ts';
import { ENDPOINTS, CHAIN_ID } from '@/lib/injective';
import {
  buildCreateLeagueMsg,
  buildJoinLeagueMsg,
  buildSubmitPredictionMsg,
  buildSubmitResultMsg,
  buildDistributePrizesMsg,
  CONTRACT_ADDRESS,
  queries,
} from '@/lib/contract';
import type {
  League,
  LeaderboardEntry,
  Prediction,
  CreateLeagueMsg,
  SubmitPredictionMsg,
} from '@/types';

const wasmApi = new ChainGrpcWasmApi(ENDPOINTS.grpc);

async function queryContract<T>(queryB64: string): Promise<T> {
  const result = await wasmApi.fetchSmartContractState(
    CONTRACT_ADDRESS,
    queryB64
  );
  const decoded = Buffer.from(result.data as Uint8Array).toString('utf-8');
  return JSON.parse(decoded) as T;
}

export function useLeague(injectiveAddress: string | null) {
  const [leagues, setLeagues] = useState<League[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const broadcast = useCallback(
    async (msgs: unknown[]) => {
      if (!injectiveAddress) throw new Error('Wallet not connected');
      const strategy = new WalletStrategy({
        chainId: CHAIN_ID,
        wallet: Wallet.Keplr,
      });
      // Use MsgBroadcasterWithPk for broadcasting via wallet
      // In production wire up proper broadcaster with wallet signing
      const result = await (strategy as unknown as { sendTransaction: (params: { msgs: unknown[]; address: string }) => Promise<{ txHash: string }> }).sendTransaction({
        msgs,
        address: injectiveAddress,
      });
      return result;
    },
    [injectiveAddress]
  );

  const fetchLeagues = useCallback(async () => {
    if (!CONTRACT_ADDRESS) return;
    setLoading(true);
    setError(null);
    try {
      const data = await queryContract<{ leagues: League[] }>(queries.listLeagues());
      setLeagues(data.leagues);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch leagues');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLeaderboard = useCallback(async (leagueId: string) => {
    if (!CONTRACT_ADDRESS) return;
    try {
      const data = await queryContract<{ entries: LeaderboardEntry[] }>(
        queries.getLeaderboard(leagueId)
      );
      setLeaderboard(data.entries);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch leaderboard');
    }
  }, []);

  const fetchPredictions = useCallback(
    async (leagueId: string) => {
      if (!CONTRACT_ADDRESS || !injectiveAddress) return;
      try {
        const data = await queryContract<{ predictions: Prediction[] }>(
          queries.getPredictions(leagueId, injectiveAddress)
        );
        setPredictions(data.predictions);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to fetch predictions');
      }
    },
    [injectiveAddress]
  );

  const createLeague = useCallback(
    async (msg: CreateLeagueMsg) => {
      if (!injectiveAddress) throw new Error('Wallet not connected');
      setLoading(true);
      setError(null);
      try {
        const execMsg = buildCreateLeagueMsg(injectiveAddress, msg);
        const result = await broadcast([execMsg]);
        await fetchLeagues();
        return result;
      } catch (e) {
        const errMsg = e instanceof Error ? e.message : 'Failed to create league';
        setError(errMsg);
        throw new Error(errMsg);
      } finally {
        setLoading(false);
      }
    },
    [injectiveAddress, broadcast, fetchLeagues]
  );

  const joinLeague = useCallback(
    async (leagueId: string, entryFee: string) => {
      if (!injectiveAddress) throw new Error('Wallet not connected');
      setLoading(true);
      setError(null);
      try {
        const execMsg = buildJoinLeagueMsg(injectiveAddress, { league_id: leagueId }, entryFee);
        const result = await broadcast([execMsg]);
        await fetchLeagues();
        return result;
      } catch (e) {
        const errMsg = e instanceof Error ? e.message : 'Failed to join league';
        setError(errMsg);
        throw new Error(errMsg);
      } finally {
        setLoading(false);
      }
    },
    [injectiveAddress, broadcast, fetchLeagues]
  );

  const submitPrediction = useCallback(
    async (msg: SubmitPredictionMsg) => {
      if (!injectiveAddress) throw new Error('Wallet not connected');
      setLoading(true);
      setError(null);
      try {
        const execMsg = buildSubmitPredictionMsg(injectiveAddress, msg);
        const result = await broadcast([execMsg]);
        return result;
      } catch (e) {
        const errMsg = e instanceof Error ? e.message : 'Failed to submit prediction';
        setError(errMsg);
        throw new Error(errMsg);
      } finally {
        setLoading(false);
      }
    },
    [injectiveAddress, broadcast]
  );

  const submitResult = useCallback(
    async (leagueId: string, matchId: string, homeScore: number, awayScore: number) => {
      if (!injectiveAddress) throw new Error('Wallet not connected');
      setLoading(true);
      setError(null);
      try {
        const execMsg = buildSubmitResultMsg(injectiveAddress, {
          league_id: leagueId,
          match_id: matchId,
          home_score: homeScore,
          away_score: awayScore,
        });
        const result = await broadcast([execMsg]);
        return result;
      } catch (e) {
        const errMsg = e instanceof Error ? e.message : 'Failed to submit result';
        setError(errMsg);
        throw new Error(errMsg);
      } finally {
        setLoading(false);
      }
    },
    [injectiveAddress, broadcast]
  );

  const distributePrizes = useCallback(
    async (leagueId: string) => {
      if (!injectiveAddress) throw new Error('Wallet not connected');
      setLoading(true);
      setError(null);
      try {
        const execMsg = buildDistributePrizesMsg(injectiveAddress, { league_id: leagueId });
        const result = await broadcast([execMsg]);
        return result;
      } catch (e) {
        const errMsg = e instanceof Error ? e.message : 'Failed to distribute prizes';
        setError(errMsg);
        throw new Error(errMsg);
      } finally {
        setLoading(false);
      }
    },
    [injectiveAddress, broadcast]
  );

  return {
    leagues,
    leaderboard,
    predictions,
    loading,
    error,
    fetchLeagues,
    fetchLeaderboard,
    fetchPredictions,
    createLeague,
    joinLeague,
    submitPrediction,
    submitResult,
    distributePrizes,
  };
}
