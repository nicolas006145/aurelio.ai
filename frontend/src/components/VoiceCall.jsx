import { PhoneOff, Mic, Loader2, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/i18n/I18nContext";

function initialsOf(name) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "•";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getLabels(t, name) {
  return {
    listening: t("voiceCall.listening", { name }),
    thinking: t("voiceCall.thinking", { name }),
    speaking: t("voiceCall.speaking", { name }),
    error: t("voiceCall.error"),
    idle: t("voiceCall.idle", { name }),
  };
}

export function VoiceCall({ call, persona, personaName }) {
  const { t } = useI18n();
  const name = personaName || t("landing.brand");
  const LABELS = getLabels(t, name);
  const avatar = persona?.avatar || persona?.picture || "";
  const { active, phase, level, lastTranscript, lastReply, error, hangUp, interrupt } = call;
  const scale = phase === "listening" ? 1 + Math.min(level * 6, 0.6) : phase === "speaking" ? 1.08 : 1;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          data-testid="voice-call-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-between bg-[var(--bg-main)] px-6 py-10 overflow-hidden"
        >
          <div className="grain" />
          <div className="relative z-10 text-center">
            <p className="eyebrow">{t("voiceCall.title", { name })}</p>
            <p data-testid="voice-call-status" className="mt-2 text-sm text-[var(--text-secondary)]">
              {error || LABELS[phase]}
            </p>
          </div>

          <button
            data-testid="voice-call-orb"
            onClick={phase === "speaking" ? interrupt : undefined}
            className="relative z-10 grid place-items-center"
            aria-label={t("voiceCall.orbAriaLabel", { name })}
          >
            <motion.span
              animate={{ scale: scale * 1.35, opacity: phase === "listening" ? 0.25 + level * 2 : 0.15 }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
              className="absolute h-44 w-44 rounded-full bg-[var(--terracotta)]"
            />
            <motion.span
              animate={{ scale: phase === "speaking" ? [1.1, 1.25, 1.1] : scale * 1.15 }}
              transition={phase === "speaking" ? { repeat: Infinity, duration: 1.6 } : { type: "spring", stiffness: 140, damping: 16 }}
              className="absolute h-44 w-44 rounded-full border border-[var(--border-accent)]"
            />
            {avatar ? (
              <img
                src={avatar}
                alt={t("voiceCall.orbImgAlt", { name })}
                className="relative h-44 w-44 rounded-full object-cover border-2 border-[var(--border-accent)] shadow-2xl"
              />
            ) : (
              <span
                role="img"
                aria-label={t("voiceCall.orbImgAlt", { name })}
                className="relative grid place-items-center h-44 w-44 rounded-full border-2 border-[var(--border-accent)] shadow-2xl bg-[var(--bg-surface)]"
              >
                <span className="font-serif-display text-6xl font-semibold text-[var(--terracotta)]">
                  {initialsOf(name)}
                </span>
              </span>
            )}
            <span className="absolute -bottom-3 grid place-items-center h-10 w-10 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--terracotta)]">
              {phase === "thinking" ? (
                <Loader2 size={18} className="animate-spin" />
              ) : phase === "error" ? (
                <AlertTriangle size={18} />
              ) : (
                <Mic size={18} className={phase === "listening" ? "" : "opacity-40"} />
              )}
            </span>
          </button>

          <div className="relative z-10 w-full max-w-md text-center space-y-3 min-h-[120px]">
            {lastTranscript && (
              <p data-testid="voice-call-transcript" className="text-sm text-[var(--text-muted)] italic">
                “{lastTranscript}”
              </p>
            )}
            {lastReply && (
              <p data-testid="voice-call-reply" className="font-serif-display text-lg leading-snug text-[var(--text-primary)] line-clamp-5">
                {lastReply}
              </p>
            )}
          </div>

          <button
            data-testid="voice-call-hangup"
            onClick={hangUp}
            className="relative z-10 flex items-center gap-2 rounded-full bg-red-500/90 text-white px-7 py-3.5 font-semibold hover:bg-red-500 transition-colors"
          >
            <PhoneOff size={18} /> {t("voiceCall.hangUp")}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
