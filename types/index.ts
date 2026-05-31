export type WalletStatus = 'idle' | 'connecting' | 'connected' | 'error';

export interface WalletState {
  address: string | null;
  injectiveAddress: string | null;
  balance: string | null;
  status: WalletStatus;
  error: string | null;
}

export interface League {
  id: string;
  name: string;
  admin: string;
  entry_fee: string; // in INJ (raw)
  max_participants: number;
  participants: string[];
  status: 'open' | 'active' | 'finished';
  created_at: number;
  prize_pool: string;
}

export interface Prediction {
  predictor: string;
  league_id: string;
  match_id: string;
  home_score: number;
  away_score: number;
  submitted_at: number;
}

export interface MatchResult {
  match_id: string;
  home_team: string;
  away_team: string;
  home_score: number;
  away_score: number;
  stage: string;
}

export interface LeaderboardEntry {
  address: string;
  points: number;
  correct_scores: number;
  correct_outcomes: number;
  rank: number;
}

export interface CreateLeagueMsg {
  name: string;
  entry_fee: string;
  max_participants: number;
}

export interface JoinLeagueMsg {
  league_id: string;
}

export interface SubmitPredictionMsg {
  league_id: string;
  match_id: string;
  home_score: number;
  away_score: number;
}

export interface SubmitResultMsg {
  league_id: string;
  match_id: string;
  home_score: number;
  away_score: number;
}

export interface DistributePrizesMsg {
  league_id: string;
}
