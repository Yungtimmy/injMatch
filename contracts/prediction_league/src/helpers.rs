use cosmwasm_std::{Addr, CosmosMsg, StdResult, WasmMsg, to_json_binary};
use serde::{Deserialize, Serialize};

use crate::msg::ExecuteMsg;

/// Helper wrapper for calling this contract from other contracts.
#[derive(Serialize, Deserialize, Clone, Debug, PartialEq)]
pub struct PredictionLeagueContract(pub Addr);

impl PredictionLeagueContract {
    pub fn addr(&self) -> Addr {
        self.0.clone()
    }

    pub fn call<T: Into<ExecuteMsg>>(&self, msg: T) -> StdResult<CosmosMsg> {
        let msg = to_json_binary(&msg.into())?;
        Ok(WasmMsg::Execute {
            contract_addr: self.addr().into(),
            msg,
            funds: vec![],
        }
        .into())
    }
}
