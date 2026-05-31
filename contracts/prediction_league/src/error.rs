use cosmwasm_std::StdError;
use thiserror::Error;

#[derive(Error, Debug)]
pub enum ContractError {
    #[error("{0}")]
    Std(#[from] StdError),

    #[error("Unauthorized: {msg}")]
    Unauthorized { msg: String },

    #[error("League not found: {id}")]
    LeagueNotFound { id: String },

    #[error("League is not open for joining")]
    LeagueNotOpen,

    #[error("League is full")]
    LeagueFull,

    #[error("Already a member of this league")]
    AlreadyMember,

    #[error("Insufficient entry fee: required {required}, sent {sent}")]
    InsufficientEntryFee { required: String, sent: String },

    #[error("Prediction deadline has passed")]
    PredictionDeadlinePassed,

    #[error("Match result already submitted")]
    ResultAlreadySubmitted,

    #[error("League not finished")]
    LeagueNotFinished,

    #[error("Prizes already distributed")]
    PrizesAlreadyDistributed,

    #[error("Not a league member")]
    NotAMember,
}
