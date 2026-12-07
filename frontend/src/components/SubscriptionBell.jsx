import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useI18n } from "@/i18n/I18nContext";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

function buildNoticeConfig(t) {
  return {
    expiring_soon: {
      renderMessage: (n) => t("subscription.expiringSoon", { days: n.days ?? "X" }),
      ctaLabel: t("subscription.cta.viewPlans"),
      ctaPath: "/planos",
    },
    expired: {
      renderMessage: () => t("subscription.expired"),
      ctaLabel: t("subscription.cta.regularize"),
      ctaPath: "/planos",
    },
    canceled: {
      renderMessage: () => t("subscription.canceled"),
      ctaLabel: t("subscription.cta.check"),
      ctaPath: "/meu-plano",
    },
    processing_payment: {
      renderMessage: () => t("subscription.processing"),
      ctaLabel: t("subscription.cta.renew"),
      ctaPath: "/meu-plano",
    },
  };
}

// Backend notice messages come in pt-BR; derive a typed config from the known
// type, falling back to string matching for legacy payloads.
function fallbackConfig(t, notice) {
  const msg = notice?.message || "";
  if (notice?.type === "expiring_soon" || msg.includes("vence em")) {
    const daysMatch = msg.match(/(\d+)\s*dia/);
    return {
      renderMessage: () => t("subscription.expiringSoon", { days: daysMatch?.[1] ?? "X" }),
      ctaLabel: t("subscription.cta.viewPlans"),
      ctaPath: "/planos",
    };
  }
  if (notice?.type === "expired" || msg.includes("venceu")) {
    return {
      renderMessage: () => t("subscription.expired"),
      ctaLabel: t("subscription.cta.regularize"),
      ctaPath: "/planos",
    };
  }
  if (notice?.type === "canceled" || msg.includes("cancelado")) {
    return {
      renderMessage: () => t("subscription.canceled"),
      ctaLabel: t("subscription.cta.check"),
      ctaPath: "/meu-plano",
    };
  }
  if (notice?.type === "processing_payment" || msg.includes("processamento")) {
    return {
      renderMessage: () => t("subscription.processing"),
      ctaLabel: t("subscription.cta.renew"),
      ctaPath: "/meu-plano",
    };
  }
  return {
    renderMessage: () => msg || t("subscription.update"),
    ctaLabel: t("subscription.cta.viewPlans"),
    ctaPath: "/planos",
  };
}

export function SubscriptionBell({ subscription, user }) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const NOTICE_CONFIG = buildNoticeConfig(t);
  const notices = subscription?.notices || user?.subscription?.notices || [];
  const hasUnread = notices.some((n) => !n.read);
  const sub = subscription || user?.subscription;
  const planName = sub?.plan?.name || user?.plan?.name || null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="relative grid place-items-center h-8 w-8 rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--terracotta)] hover:border-[var(--border-accent)] transition-colors"
          aria-label={t("subscription.bellAria")}
          title={t("subscription.bellAria")}
        >
          <Bell size={15} />
          {hasUnread && (
            <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500 ring-2 ring-[var(--bg-surface)]" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[320px] rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-0 shadow-xl"
      >
        <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell size={14} className="text-[var(--terracotta)]" />
            <span className="text-sm font-semibold text-[var(--text-primary)]">{t("subscription.header")}</span>
          </div>
          {planName && (
            <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[var(--terracotta)]">
              {planName}
            </span>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {notices.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-[var(--text-secondary)] mb-1">{t("subscription.allGood")}</p>
              <p className="text-xs text-[var(--text-muted)]">
                {t("subscription.noNotices")}
              </p>
            </div>
          ) : (
            notices.map((notice, idx) => {
              const typeConfig = NOTICE_CONFIG[notice.type] || fallbackConfig(t, notice);
              const message = typeConfig.renderMessage(notice);
              return (
                <div
                  key={notice.id || idx}
                  className={`px-4 py-3 border-b last:border-b-0 border-[var(--border)] ${
                    !notice.read ? "bg-[var(--terracotta)]/5" : ""
                  }`}
                >
                  <div className="flex items-start gap-2 mb-2.5">
                    {!notice.read && (
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--terracotta)] shrink-0" />
                    )}
                    <p className={`text-sm leading-relaxed text-[var(--text-secondary)] ${!notice.read ? "text-[var(--text-primary)]" : ""}`}>
                      {message}
                    </p>
                  </div>
                  <div className="flex justify-end pl-3.5">
                    <button
                      type="button"
                      onClick={() => navigate(typeConfig.ctaPath)}
                      className="rounded-full border border-[var(--border-accent)] text-[var(--terracotta)] px-3.5 py-1.5 text-xs font-medium hover:bg-[var(--terracotta)] hover:text-[#0f0e0d] transition-colors"
                    >
                      {typeConfig.ctaLabel}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div className="px-4 py-3 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => navigate("/meu-plano")}
            className="w-full text-center text-xs text-[var(--text-muted)] hover:text-[var(--terracotta)] transition-colors"
          >
            {t("subscription.manage")}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default SubscriptionBell;
