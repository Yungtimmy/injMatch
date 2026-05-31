#[cfg(not(feature = "library"))]
use cosmwasm_std::entry_point;
use cosmwasm_std::{
    to_json_binary, BankMsg, Binary, Coin, Deps, DepsMut, Env, MessageInfo, Order, Response,
    StdResult, Uint128,
};
use cw2::set_contract_version;

use crate::error::ContractError;
use crate::msg::{
    ExecuteMsg, InstantiateMsg, LeaderboardResponse, LeagueResponse, ListLeaguesResponse,
    PredictionsResponse, QueryMsg,
};
use crate::state::{
    Config, League, LeaderboardEntry, LeagueStatus, MatchResult, Prediction, CONFIG, LEAGUES,
    PREDICTIONS, RESULTS,
};

const CONTRACT_NAME: &str = "crates.io:prediction-league";
const CONTRACT_VERSION: &str = env!("CARGO_PKG_VERSION");

const INJ_DENOM: &str = "inj";
const POINTS_EXACT_SCORE: u32 = 3;
const POINTS_CORRECT_OUTCOME: u32 = 1;
const DEFAULT_PAGE_LIMIT: u32 = 30;

#[cfg_attr(not(feature = "library"), entry_point)]
pub fn instantiate(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    _msg: InstantiateMsg,
) -> Result<Response, ContractError> {
    set_contract_version(deps.storage, CONTRACT_NAME, CONTRACT_VERSION)?;
    let config = Config {
        admin: info.sender.clone(),
        league_count: 0,
    };
    CONFIG.save(deps.storage, &config)?;
    Ok(Response::new()
        .add_attribute("action", "instantiate")
        .add_attribute("admin", info.sender))
}

#[cfg_attr(not(feature = "library"), entry_point)]
pub fn execute(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    msg: ExecuteMsg,
) -> Result<Response, ContractError> {
    match msg {
        ExecuteMsg::CreateLeague { name, entry_fee, max_participants } => {
            execute_create_league(deps, env, info, name, entry_fee, max_participants)
        }
        ExecuteMsg::JoinLeague { league_id } => execute_join_league(deps, env, info, league_id),
        ExecuteMsg::SubmitPrediction { league_id, match_id, home_score, away_score } => {
            execute_submit_prediction(deps, env, info, league_id, match_id, home_score, away_score)
        }
        ExecuteMsg::SubmitResult { league_id, match_id, home_score, away_score } => {
            execute_submit_result(deps, env, info, league_id, match_id, home_score, away_score)
        }
        ExecuteMsg::DistributePrizes { league_id } => {
            execute_distribute_prizes(deps, env, info, league_id)
        }
        ExecuteMsg::FinishLeague { league_id } => {
            execute_finish_league(deps, env, info, league_id)
        }
    }
}

fn execute_create_league(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    name: String,
    entry_fee: Uint128,
    max_participants: u32,
) -> Result<Response, ContractError> {
    let mut config = CONFIG.load(deps.storage)?;
    config.league_count += 1;
    let league_id = format!("league_{}", config.league_count);

    let league = League {
        id: league_id.clone(),
        name: name.clone(),
        admin: info.sender.clone(),
        entry_fee,
        max_participants,
        participants: vec![],
        status: LeagueStatus::Open,
        created_at: env.block.time.seconds(),
        prize_pool: Uint128::zero(),
        prizes_distributed: false,
    };

    LEAGUES.save(deps.storage, &league_id, &league)?;
    CONFIG.save(deps.storage, &config)?;

    Ok(Response::new()
        .add_attribute("action", "create_league")
        .add_attribute("league_id", league_id)
        .add_attribute("creator", info.sender))
}

fn execute_join_league(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    league_id: String,
) -> Result<Response, ContractError> {
    let mut league = LEAGUES
        .load(deps.storage, &league_id)
        .map_err(|_| ContractError::LeagueNotFound { id: league_id.clone() })?;

    if !matches!(league.status, LeagueStatus::Open) {
        return Err(ContractError::LeagueNotOpen);
    }
    if league.participants.len() as u32 >= league.max_participants {
        return Err(ContractError::LeagueFull);
    }
    if league.participants.contains(&info.sender) {
        return Err(ContractError::AlreadyMember);
    }

    // Validate entry fee payment
    if !league.entry_fee.is_zero() {
        let sent = info
            .funds
            .iter()
            .find(|c| c.denom == INJ_DENOM)
            .map(|c| c.amount)
            .unwrap_or(Uint128::zero());

        if sent < league.entry_fee {
            return Err(ContractError::InsufficientEntryFee {
                required: league.entry_fee.to_string(),
                sent: sent.to_string(),
            });
        }
        league.prize_pool += league.entry_fee;
    }

    league.participants.push(info.sender.clone());
    LEAGUES.save(deps.storage, &league_id, &league)?;

    Ok(Response::new()
        .add_attribute("action", "join_league")
        .add_attribute("league_id", league_id)
        .add_attribute("participant", info.sender))
}

fn execute_submit_prediction(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    league_id: String,
    match_id: String,
    home_score: u32,
    away_score: u32,
) -> Result<Response, ContractError> {
    let league = LEAGUES
        .load(deps.storage, &league_id)
        .map_err(|_| ContractError::LeagueNotFound { id: league_id.clone() })?;

    if !league.participants.contains(&info.sender) {
        return Err(ContractError::NotAMember);
    }
    if matches!(league.status, LeagueStatus::Finished) {
        return Err(ContractError::PredictionDeadlinePassed);
    }

    let prediction = Prediction {
        predictor: info.sender.clone(),
        league_id: league_id.clone(),
        match_id: match_id.clone(),
        home_score,
        away_score,
        submitted_at: env.block.time.seconds(),
    };

    PREDICTIONS.save(
        deps.storage,
        (&league_id, info.sender.as_str(), &match_id),
        &prediction,
    )?;

    Ok(Response::new()
        .add_attribute("action", "submit_prediction")
        .add_attribute("league_id", league_id)
        .add_attribute("match_id", match_id)
        .add_attribute("predictor", info.sender))
}

fn execute_submit_result(
    deps: DepsMut,
    env: Env,
    info: MessageInfo,
    league_id: String,
    match_id: String,
    home_score: u32,
    away_score: u32,
) -> Result<Response, ContractError> {
    let league = LEAGUES
        .load(deps.storage, &league_id)
        .map_err(|_| ContractError::LeagueNotFound { id: league_id.clone() })?;

    if info.sender != league.admin {
        return Err(ContractError::Unauthorized {
            msg: "Only the league admin can submit results".into(),
        });
    }

    if RESULTS.has(deps.storage, (&league_id, &match_id)) {
        return Err(ContractError::ResultAlreadySubmitted);
    }

    let result = MatchResult {
        match_id: match_id.clone(),
        home_score,
        away_score,
        submitted_at: env.block.time.seconds(),
    };

    RESULTS.save(deps.storage, (&league_id, &match_id), &result)?;

    Ok(Response::new()
        .add_attribute("action", "submit_result")
        .add_attribute("league_id", league_id)
        .add_attribute("match_id", match_id))
}

fn execute_finish_league(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    league_id: String,
) -> Result<Response, ContractError> {
    let mut league = LEAGUES
        .load(deps.storage, &league_id)
        .map_err(|_| ContractError::LeagueNotFound { id: league_id.clone() })?;

    if info.sender != league.admin {
        return Err(ContractError::Unauthorized {
            msg: "Only the league admin can finish the league".into(),
        });
    }

    league.status = LeagueStatus::Finished;
    LEAGUES.save(deps.storage, &league_id, &league)?;

    Ok(Response::new()
        .add_attribute("action", "finish_league")
        .add_attribute("league_id", &league_id))
}

fn execute_distribute_prizes(
    deps: DepsMut,
    _env: Env,
    info: MessageInfo,
    league_id: String,
) -> Result<Response, ContractError> {
    let league = LEAGUES
        .load(deps.storage, &league_id)
        .map_err(|_| ContractError::LeagueNotFound { id: league_id.clone() })?;

    if info.sender != league.admin {
        return Err(ContractError::Unauthorized {
            msg: "Only the league admin can distribute prizes".into(),
        });
    }
    if !matches!(league.status, LeagueStatus::Finished) {
        return Err(ContractError::LeagueNotFinished);
    }
    if league.prizes_distributed {
        return Err(ContractError::PrizesAlreadyDistributed);
    }
    if league.prize_pool.is_zero() {
        return Ok(Response::new().add_attribute("action", "distribute_prizes_noop"));
    }

    // Build leaderboard
    let leaderboard = build_leaderboard(deps.as_ref(), &league_id, &league.participants)?;

    // Simple distribution: top 3 split 60/30/10
    let prize_pool = league.prize_pool;
    let splits: &[(u128, u128)] = &[(6, 10), (3, 10), (1, 10)];
    let mut msgs: Vec<BankMsg> = vec![];

    for (i, entry) in leaderboard.iter().take(3).enumerate() {
        let (num, denom) = splits[i];
        let amount = prize_pool.multiply_ratio(num, denom);
        if !amount.is_zero() {
            msgs.push(BankMsg::Send {
                to_address: entry.address.to_string(),
                amount: vec![Coin { denom: INJ_DENOM.into(), amount }],
            });
        }
    }

    // Mark distributed
    let mut updated = league.clone();
    updated.prizes_distributed = true;
    LEAGUES.save(deps.storage, &league_id, &updated)?;

    Ok(Response::new()
        .add_messages(msgs)
        .add_attribute("action", "distribute_prizes")
        .add_attribute("league_id", league_id)
        .add_attribute("prize_pool", prize_pool))
}

fn build_leaderboard(
    deps: Deps,
    league_id: &str,
    participants: &[cosmwasm_std::Addr],
) -> StdResult<Vec<LeaderboardEntry>> {
    let mut entries: Vec<LeaderboardEntry> = vec![];

    for addr in participants {
        let mut points = 0u32;
        let mut correct_scores = 0u32;
        let mut correct_outcomes = 0u32;

        // Iterate all predictions for this participant in this league
        let prefix = (league_id, addr.as_str());
        let preds: Vec<Prediction> = PREDICTIONS
            .prefix(prefix)
            .range(deps.storage, None, None, Order::Ascending)
            .filter_map(|r| r.ok().map(|(_, v)| v))
            .collect();

        for pred in &preds {
            if let Ok(Some(result)) = RESULTS
                .may_load(deps.storage, (league_id, &pred.match_id))
            {
                if pred.home_score == result.home_score && pred.away_score == result.away_score {
                    points += POINTS_EXACT_SCORE;
                    correct_scores += 1;
                } else {
                    let pred_outcome = outcome(pred.home_score, pred.away_score);
                    let result_outcome = outcome(result.home_score, result.away_score);
                    if pred_outcome == result_outcome {
                        points += POINTS_CORRECT_OUTCOME;
                        correct_outcomes += 1;
                    }
                }
            }
        }

        entries.push(LeaderboardEntry {
            address: addr.clone(),
            points,
            correct_scores,
            correct_outcomes,
            rank: 0,
        });
    }

    // Sort descending by points
    entries.sort_by(|a, b| b.points.cmp(&a.points));
    for (i, entry) in entries.iter_mut().enumerate() {
        entry.rank = (i + 1) as u32;
    }

    Ok(entries)
}

fn outcome(home: u32, away: u32) -> i8 {
    if home > away { 1 } else if home < away { -1 } else { 0 }
}

#[cfg_attr(not(feature = "library"), entry_point)]
pub fn query(deps: Deps, _env: Env, msg: QueryMsg) -> StdResult<Binary> {
    match msg {
        QueryMsg::GetLeague { league_id } => {
            let league = LEAGUES.load(deps.storage, &league_id)?;
            to_json_binary(&LeagueResponse { league })
        }
        QueryMsg::ListLeagues { start_after, limit } => {
            let limit = limit.unwrap_or(DEFAULT_PAGE_LIMIT) as usize;
            let leagues: Vec<League> = LEAGUES
                .range(deps.storage, None, None, Order::Ascending)
                .filter_map(|r| r.ok().map(|(_, v)| v))
                .skip_while(|l| {
                    if let Some(ref sa) = start_after {
                        &l.id <= sa
                    } else {
                        false
                    }
                })
                .take(limit)
                .collect();
            to_json_binary(&ListLeaguesResponse { leagues })
        }
        QueryMsg::GetLeaderboard { league_id } => {
            let league = LEAGUES.load(deps.storage, &league_id)?;
            let entries = build_leaderboard(deps, &league_id, &league.participants)?;
            to_json_binary(&LeaderboardResponse { entries })
        }
        QueryMsg::GetPredictions { league_id, address } => {
            let addr = deps.api.addr_validate(&address)?;
            let prefix = (league_id.as_str(), addr.as_str());
            let predictions: Vec<Prediction> = PREDICTIONS
                .prefix(prefix)
                .range(deps.storage, None, None, Order::Ascending)
                .filter_map(|r| r.ok().map(|(_, v)| v))
                .collect();
            to_json_binary(&PredictionsResponse { predictions })
        }
    }
}
