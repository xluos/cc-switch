use crate::store::AppState;
use crate::services::subscription::SubscriptionQuota;
use tauri::State;

/// 查询官方订阅额度
///
/// 读取 CLI 工具已有的 OAuth 凭据并调用官方 API 获取使用额度。
#[tauri::command]
pub async fn get_subscription_quota(
    state: State<'_, AppState>,
    tool: String,
    #[allow(non_snake_case)] providerId: Option<String>,
) -> Result<SubscriptionQuota, String> {
    if tool == "codex" {
        if let Some(provider_id) = providerId.as_deref() {
            if let Some(provider) = state
                .db
                .get_provider_by_id(provider_id, "codex")
                .map_err(|e| e.to_string())?
            {
                if let Some(auth) = provider.settings_config.get("auth") {
                    crate::codex_config::write_codex_provider_auth_snapshot(provider_id, auth)
                        .map_err(|e| e.to_string())?;
                }
            }
        }
    }

    crate::services::subscription::get_subscription_quota(&tool, providerId.as_deref()).await
}
