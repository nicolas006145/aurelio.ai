import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Globe, Check, X } from "lucide-react";
import { useI18n, SUPPORTED_LANGUAGES } from "@/i18n/I18nContext";

export function LanguageSelector({ compact = true, className = "" }) {
  const { language, setLanguage, t } = useI18n();
  const [open, setOpen] = useState(false);

  // Fecha o modal com a tecla Escape e trava o scroll do fundo.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const current = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("app.language")}
        title={t("app.language")}
        className={`flex items-center gap-1.5 h-9 rounded-full border border-[var(--border)] px-3 text-[var(--text-secondary)] hover:text-[var(--terracotta)] hover:border-[var(--border-accent)] transition-colors ${compact ? "text-xs" : "text-sm"} ${className}`}
      >
        <Globe size={compact ? 14 : 16} />
        <span className="font-medium">{current.flag}</span>
        {!compact && <span className="uppercase tracking-wider">{current.code}</span>}
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--bg-overlay)] backdrop-blur-md px-4"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-sm rounded-3xl border border-[var(--border)] bg-[var(--bg-surface)] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2 text-[var(--terracotta)]">
                  <Globe size={18} />
                  <span className="font-serif-display text-lg font-semibold text-[var(--text-primary)]">
                    {t("app.language")}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar"
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {SUPPORTED_LANGUAGES.map((l) => {
                  const active = language === l.code;
                  return (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setLanguage(l.code);
                        setOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors ${
                        active
                          ? "border-[var(--border-accent)] bg-[var(--terracotta)]/10 text-[var(--terracotta)]"
                          : "border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-main)]"
                      }`}
                    >
                      <span className="text-2xl">{l.flag}</span>
                      <span className="flex-1 font-medium">{l.label}</span>
                      {active && <Check size={18} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export default LanguageSelector;
