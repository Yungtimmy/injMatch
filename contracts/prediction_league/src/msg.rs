use cosmwasm_schema::{cw_serde, QueryResponses};
use cosmwasm_std::Uint128;

use crate::state::{League, LeaderboardEntry, Prediction};

#[cw_serde]
pub struct InstantiateMsg {}

#[cw_serde]
pub enum ExecuteMsg {
    /// Create a new prediction league
    CreateLeague {
        name: String,
        entry_fee: Uint128,
        max_participants: u32,
    },
    /// Join an existing open league (sends entry fee as funds)
    JoinLeague {
        league_id: String,
    },
    /// Submit a score prediction for a match
    SubmitPrediction {
        league_id: String,
        match_id: String,
        home_score: u32,
        away_score: u32,
    },
    /// Admin-only: record the official result for a match
    SubmitResult {
        league_id: String,
        match_id: String,
        home_score: u32,
        away_score: u32,
    },
    /// Admin-only: distribute prizes after league finishes
    DistributePrizes {
        league_id: String,
    },
    /// Admin-only: mark league as finished (no more predictions)
    FinishLeague {
        league_id: String,
    },
}

#[cw_serde]
#[derive(QueryResponses)]
pub enum QueryMsg {
    #[returns(LeagueResponse)]
    GetLeague { league_id: String },

    #[returns(ListLeaguesResponse)]
    ListLeagues {
        start_after: Option<String>,
        limit: Option<u32>,
    },

    #[returns(LeaderboardResponse)]
    GetLeaderboard { league_id: String },

    #[returns(PredictionsResponse)]
    GetPredictions { league_id: String, address: String },
}

#[cw_serde]
pub struct LeagueResponse {
    pub league: League,
}

#[cw_serde]
pub struct ListLeaguesResponse {
    pub leagues: Vec<League>,
}

#[cw_serde]
pub struct LeaderboardResponse {
    pub entries: Vec<LeaderboardEntry>,
}

#[cw_serde]
pub struct PredictionsResponse {
    pub predictions: Vec<Prediction>,
}
