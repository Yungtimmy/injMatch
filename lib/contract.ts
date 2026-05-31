import {
  MsgExecuteContractCompat,
  toBase64,
} from '@injectivelabs/sdk-ts';
import type {
  CreateLeagueMsg,
  JoinLeagueMsg,
  SubmitPredictionMsg,
  SubmitResultMsg,
  DistributePrizesMsg,
} from '@/types';

// Replace with deployed contract address after deployment
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';

export function buildCreateLeagueMsg(
  sender: string,
  msg: CreateLeagueMsg,
  funds?: { denom: string; amount: string }[]
) {
  return MsgExecuteContractCompat.fromJSON({
    contractAddress: CONTRACT_ADDRESS,
    sender,
    msg: { create_league: msg },
    funds,
  });
}

export function buildJoinLeagueMsg(
  sender: string,
  msg: JoinLeagueMsg,
  entryFee: string
) {
  return MsgExecuteContractCompat.fromJSON({
    contractAddress: CONTRACT_ADDRESS,
    sender,
    msg: { join_league: msg },
    funds: entryFee !== '0' ? [{ denom: 'inj', amount: entryFee }] : [],
  });
}

export function buildSubmitPredictionMsg(
  sender: string,
  msg: SubmitPredictionMsg
) {
  return MsgExecuteContractCompat.fromJSON({
    contractAddress: CONTRACT_ADDRESS,
    sender,
    msg: { submit_prediction: msg },
  });
}

export function buildSubmitResultMsg(
  sender: string,
  msg: SubmitResultMsg
) {
  return MsgExecuteContractCompat.fromJSON({
    contractAddress: CONTRACT_ADDRESS,
    sender,
    msg: { submit_result: msg },
  });
}

export function buildDistributePrizesMsg(
  sender: string,
  msg: DistributePrizesMsg
) {
  return MsgExecuteContractCompat.fromJSON({
    contractAddress: CONTRACT_ADDRESS,
    sender,
    msg: { distribute_prizes: msg },
  });
}

// Query helpers — call these via CosmWasm query endpoint
export const queries = {
  getLeague: (leagueId: string) =>
    toBase64({ get_league: { league_id: leagueId } }),

  getLeaderboard: (leagueId: string) =>
    toBase64({ get_leaderboard: { league_id: leagueId } }),

  getPredictions: (leagueId: string, address: string) =>
    toBase64({ get_predictions: { league_id: leagueId, address } }),

  listLeagues: () =>
    toBase64({ list_leagues: {} }),
};
