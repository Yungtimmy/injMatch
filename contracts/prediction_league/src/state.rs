use cosmwasm_schema::cw_serde;
use cosmwasm_std::{Addr, Uint128};
use cw_storage_plus::{Item, Map};

#[cw_serde]
pub struct Config {
    pub admin: Addr,
    pub league_count: u64,
}

#[cw_serde]
pub enum LeagueStatus {
    Open,
    Active,
    Finished,
}

impl std::fmt::Display for LeagueStatus {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            LeagueStatus::Open => write!(f, "open"),
            LeagueStatus::Active => write!(f, "active"),
            LeagueStatus::Finished => write!(f, "finished"),
        }
    }
}

#[cw_serde]
pub struct League {
    pub id: String,
    pub name: String,
    pub admin: Addr,
    pub entry_fee: Uint128,
    pub max_participants: u32,
    pub participants: Vec<Addr>,
    pub status: LeagueStatus,
    pub created_at: u64,
    pub prize_pool: Uint128,
    pub prizes_distributed: bool,
}

#[cw_serde]
pub struct Prediction {
    pub predictor: Addr,
    pub league_id: String,
    pub match_id: String,
    pub home_score: u32,
    pub away_score: u32,
    pub submitted_at: u64,
}

#[cw_serde]
pub struct MatchResult {
    pub match_id: String,
    pub home_score: u32,
    pub away_score: u32,
    pub submitted_at: u64,
}

#[cw_serde]
pub struct LeaderboardEntry {
    pub address: Addr,
    pub points: u32,
    pub correct_scores: u32,
    pub correct_outcomes: u32,
    pub rank: u32,
}

pub const CONFIG: Item<Config> = Item::new("config");

// league_id -> League
pub const LEAGUES: Map<&str, League> = Map::new("leagues");

// (league_id, predictor_address, match_id) -> Prediction
pub const PREDICTIONS: Map<(&str, &str, &str), Prediction> = Map::new("predictions");

// (league_id, match_id) -> MatchResult
pub const RESULTS: Map<(&str, &str), MatchResult> = Map::new("results");
