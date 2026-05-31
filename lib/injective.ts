import {
  Network,
  getNetworkEndpoints,
} from '@injectivelabs/networks';
import {
  ChainGrpcBankApi,
} from '@injectivelabs/sdk-ts';

export const NETWORK = Network.Testnet;
export const CHAIN_ID = 'injective-888';
export const ENDPOINTS = getNetworkEndpoints(NETWORK);

export const bankApi = new ChainGrpcBankApi(ENDPOINTS.grpc);

export const INJ_DENOM = 'inj';
export const INJ_DECIMALS = 18;

export function formatInj(rawAmount: string): string {
  const amount = BigInt(rawAmount || '0');
  const divisor = BigInt(10 ** INJ_DECIMALS);
  const whole = amount / divisor;
  const fraction = amount % divisor;
  const fractionStr = fraction.toString().padStart(INJ_DECIMALS, '0').slice(0, 4);
  return `${whole}.${fractionStr}`;
}

export function toRawInj(inj: string): string {
  const [whole, frac = ''] = inj.split('.');
  const fracPadded = frac.padEnd(INJ_DECIMALS, '0').slice(0, INJ_DECIMALS);
  return (BigInt(whole) * BigInt(10 ** INJ_DECIMALS) + BigInt(fracPadded)).toString();
}

export function shortenAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}
