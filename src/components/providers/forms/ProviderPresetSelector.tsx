import { useTranslation } from "react-i18next";
import { FormLabel } from "@/components/ui/form";
import { ClaudeIcon, CodexIcon, GeminiIcon } from "@/components/BrandIcons";
import {
  Zap,
  Star,
  Layers,
  Settings2,
  RefreshCw,
  AlertCircle,
  Clock,
} from "lucide-react";
import type { ProviderPreset } from "@/config/claudeProviderPresets";
import type { CodexProviderPreset } from "@/config/codexProviderPresets";
import type { GeminiProviderPreset } from "@/config/geminiProviderPresets";
import type { ProviderCategory } from "@/types";
import type { AppId } from "@/lib/api";
import { useSubscriptionQuota } from "@/lib/query/subscription";
import {
  TIER_I18N_KEYS,
  countdownStr,
} from "@/components/SubscriptionQuotaFooter";
import type { SubscriptionQuota } from "@/types/subscription";
import {
  universalProviderPresets,
  type UniversalProviderPreset,
} from "@/config/universalProviderPresets";
import { ProviderIcon } from "@/components/ProviderIcon";

type PresetEntry = {
  id: string;
  preset: ProviderPreset | CodexProviderPreset | GeminiProviderPreset;
};

interface ProviderPresetSelectorProps {
  appId: AppId;
  providerId?: string;
  selectedPresetId: string | null;
  groupedPresets: Record<string, PresetEntry[]>;
  categoryKeys: string[];
  presetCategoryLabels: Record<string, string>;
  onPresetChange: (value: string) => void;
  onUniversalPresetSelect?: (preset: UniversalProviderPreset) => void;
  onManageUniversalProviders?: () => void;
  category?: ProviderCategory; // 当前选中的分类
}

export function ProviderPresetSelector({
  appId,
  providerId,
  selectedPresetId,
  groupedPresets,
  categoryKeys,
  presetCategoryLabels,
  onPresetChange,
  onUniversalPresetSelect,
  onManageUniversalProviders,
  category,
}: ProviderPresetSelectorProps) {
  const { t } = useTranslation();
  const selectedPreset = categoryKeys
    .flatMap((categoryKey) => groupedPresets[categoryKey] ?? [])
    .find((entry) => entry.id === selectedPresetId);
  const shouldShowCodexOfficialQuota =
    appId === "codex" &&
    Boolean(providerId) &&
    selectedPreset?.preset.name === "OpenAI Official" &&
    selectedPreset.preset.category === "official";
  const {
    data: quota,
    isFetching: quotaLoading,
    refetch: refetchQuota,
  } = useSubscriptionQuota("codex", shouldShowCodexOfficialQuota, providerId);

  const getCategoryHint = (): React.ReactNode => {
    switch (category) {
      case "official":
        return t("providerForm.officialHint", {
          defaultValue: "💡 官方供应商使用浏览器登录，无需配置 API Key",
        });
      case "cn_official":
        return t("providerForm.cnOfficialApiKeyHint", {
          defaultValue: "💡 国产官方供应商只需填写 API Key，请求地址已预设",
        });
      case "aggregator":
        return t("providerForm.aggregatorApiKeyHint", {
          defaultValue: "💡 聚合服务供应商只需填写 API Key 即可使用",
        });
      case "third_party":
        return t("providerForm.thirdPartyApiKeyHint", {
          defaultValue: "💡 第三方供应商需要填写 API Key 和请求地址",
        });
      case "custom":
        return t("providerForm.customApiKeyHint", {
          defaultValue: "💡 自定义配置需手动填写所有必要字段",
        });
      case "omo":
        return t("providerForm.omoHint", {
          defaultValue:
            "💡 OMO 配置管理 Agent 模型分配，兼容 oh-my-openagent.jsonc / oh-my-opencode.jsonc",
        });
      default:
        return t("providerPreset.hint", {
          defaultValue: "选择预设后可继续调整下方字段。",
        });
    }
  };

  const renderPresetIcon = (
    preset: ProviderPreset | CodexProviderPreset | GeminiProviderPreset,
  ) => {
    const iconType = preset.theme?.icon;
    if (!iconType) return null;

    switch (iconType) {
      case "claude":
        return <ClaudeIcon size={14} />;
      case "codex":
        return <CodexIcon size={14} />;
      case "gemini":
        return <GeminiIcon size={14} />;
      case "generic":
        return <Zap size={14} />;
      default:
        return null;
    }
  };

  const getPresetButtonClass = (
    isSelected: boolean,
    preset: ProviderPreset | CodexProviderPreset | GeminiProviderPreset,
  ) => {
    const baseClass =
      "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors";

    if (isSelected) {
      if (preset.theme?.backgroundColor) {
        return `${baseClass} text-white`;
      }
      return `${baseClass} bg-blue-500 text-white dark:bg-blue-600`;
    }

    return `${baseClass} bg-accent text-muted-foreground hover:bg-accent/80`;
  };

  const getPresetButtonStyle = (
    isSelected: boolean,
    preset: ProviderPreset | CodexProviderPreset | GeminiProviderPreset,
  ) => {
    if (!isSelected || !preset.theme?.backgroundColor) {
      return undefined;
    }

    return {
      backgroundColor: preset.theme.backgroundColor,
      color: preset.theme.textColor || "#FFFFFF",
    };
  };

  return (
    <div className="space-y-3">
      <FormLabel>{t("providerPreset.label")}</FormLabel>
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onPresetChange("custom")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedPresetId === "custom"
                ? "bg-blue-500 text-white dark:bg-blue-600"
                : "bg-accent text-muted-foreground hover:bg-accent/80"
            }`}
          >
            {t("providerPreset.custom")}
          </button>

          {categoryKeys.map((category) => {
            const entries = groupedPresets[category];
            if (!entries || entries.length === 0) return null;
            return entries.map((entry) => {
              const isSelected = selectedPresetId === entry.id;
              const isPartner = entry.preset.isPartner;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onPresetChange(entry.id)}
                  className={`${getPresetButtonClass(isSelected, entry.preset)} relative`}
                  style={getPresetButtonStyle(isSelected, entry.preset)}
                  title={
                    presetCategoryLabels[category] ?? t("providerPreset.other")
                  }
                >
                  {renderPresetIcon(entry.preset)}
                  {entry.preset.nameKey
                    ? t(entry.preset.nameKey)
                    : entry.preset.name}
                  {isPartner && (
                    <span className="absolute -top-1 -right-1 flex items-center gap-0.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-md">
                      <Star className="h-2.5 w-2.5 fill-current" />
                    </span>
                  )}
                </button>
              );
            });
          })}
        </div>

        {shouldShowCodexOfficialQuota && (
          <CodexOfficialQuotaPanel
            quota={quota}
            loading={quotaLoading}
            onRefresh={() => void refetchQuota()}
          />
        )}
      </div>

      {onUniversalPresetSelect && universalProviderPresets.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {universalProviderPresets.map((preset) => (
              <button
                key={`universal-${preset.providerType}`}
                type="button"
                onClick={() => onUniversalPresetSelect(preset)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors bg-accent text-muted-foreground hover:bg-accent/80 relative"
                title={t("universalProvider.hint", {
                  defaultValue:
                    "跨应用统一配置，自动同步到 Claude/Codex/Gemini",
                })}
              >
                <ProviderIcon icon={preset.icon} name={preset.name} size={14} />
                {preset.name}
                <span className="absolute -top-1 -right-1 flex items-center gap-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-md">
                  <Layers className="h-2.5 w-2.5" />
                </span>
              </button>
            ))}
            {onManageUniversalProviders && (
              <button
                type="button"
                onClick={onManageUniversalProviders}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors bg-accent text-muted-foreground hover:bg-accent/80"
                title={t("universalProvider.manage", {
                  defaultValue: "管理统一供应商",
                })}
              >
                <Settings2 className="h-4 w-4" />
                {t("universalProvider.manage", {
                  defaultValue: "管理",
                })}
              </button>
            )}
          </div>
        </>
      )}

      <p className="text-xs text-muted-foreground">{getCategoryHint()}</p>
    </div>
  );
}

function CodexOfficialQuotaPanel({
  quota,
  loading,
  onRefresh,
}: {
  quota: SubscriptionQuota | undefined;
  loading: boolean;
  onRefresh: () => void;
}) {
  const { t } = useTranslation();

  const formatRelativeTime = (timestamp: number) => {
    const diff = Math.floor((Date.now() - timestamp) / 1000);
    if (diff < 60) return t("usage.justNow");
    if (diff < 3600)
      return t("usage.minutesAgo", { count: Math.floor(diff / 60) });
    if (diff < 86400)
      return t("usage.hoursAgo", { count: Math.floor(diff / 3600) });
    return t("usage.daysAgo", { count: Math.floor(diff / 86400) });
  };

  return (
    <div className="w-full rounded-xl border border-border-default bg-card/80 px-4 py-3 shadow-sm md:w-[320px] md:flex-shrink-0">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-sm font-medium">
            {t("subscription.title", { defaultValue: "订阅额度" })}
          </div>
          <div className="text-xs text-muted-foreground">
            {t("providerPreset.codexOfficialQuotaHint", {
              defaultValue: "展示当前 OpenAI Official 登录下的剩余百分比与重置时间",
            })}
          </div>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-default text-muted-foreground transition-colors hover:bg-accent disabled:opacity-50"
          title={t("subscription.refresh")}
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="mt-3">
        {!quota ? (
          <div className="text-xs text-muted-foreground">
            {t("providerPreset.codexOfficialQuotaLoading", {
              defaultValue: "正在查询额度…",
            })}
          </div>
        ) : quota.credentialStatus === "not_found" ? (
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <AlertCircle size={14} className="mt-0.5 text-amber-500" />
            <span>
              {t("providerPreset.codexOfficialQuotaNotFound", {
                defaultValue:
                  "未检测到 Codex 官方登录信息，请先完成官方登录后再查看额度。",
              })}
            </span>
          </div>
        ) : quota.credentialStatus === "expired" && !quota.success ? (
          <div className="flex items-start gap-2 text-xs text-amber-600 dark:text-amber-400">
            <AlertCircle size={14} className="mt-0.5" />
            <span>{quota.error || t("subscription.expired")}</span>
          </div>
        ) : !quota.success ? (
          <div className="flex items-start gap-2 text-xs text-red-500 dark:text-red-400">
            <AlertCircle size={14} className="mt-0.5" />
            <span>{quota.error || t("subscription.queryFailed")}</span>
          </div>
        ) : quota.tiers.length === 0 ? (
          <div className="text-xs text-muted-foreground">
            {t("providerPreset.codexOfficialQuotaEmpty", {
              defaultValue: "当前没有可展示的额度窗口。",
            })}
          </div>
        ) : (
          <div className="space-y-2">
            {quota.tiers.map((tier) => {
              const remaining = Math.max(0, 100 - tier.utilization);
              const label = TIER_I18N_KEYS[tier.name]
                ? t(TIER_I18N_KEYS[tier.name])
                : tier.name;
              const reset = countdownStr(tier.resetsAt);

              return (
                <div
                  key={tier.name}
                  className="rounded-lg border border-border-default/70 bg-background/60 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted-foreground">
                      {label}
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-foreground">
                      {t("usage.remaining")}
                      {Math.round(remaining)}%
                    </span>
                  </div>
                  {reset && (
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground/80">
                      <Clock size={11} />
                      <span>{t("subscription.resetsIn", { time: reset })}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {quota?.queriedAt && (
        <div className="mt-3 flex items-center gap-1 text-[11px] text-muted-foreground/70">
          <Clock size={11} />
          <span>
            {t("providerPreset.codexOfficialQuotaUpdated", {
              defaultValue: "最近更新 {{time}}",
              time: formatRelativeTime(quota.queriedAt),
            })}
          </span>
        </div>
      )}
    </div>
  );
}
