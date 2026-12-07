import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

export default function Privacy() {
  const navigate = useNavigate();
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <div className="grain" />
      <div className="max-w-4xl mx-auto px-6 md:px-12 py-10 md:py-16 relative z-10">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--terracotta)] transition-colors mb-8"
        >
          <ArrowLeft size={16} /> {t("app.goBack")}
        </button>

        <h1 className="font-serif-display text-4xl font-bold mb-3 text-[var(--text-primary)]">
          {t("privacy.title")}
        </h1>
        <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-10">
          {t("privacy.lastUpdated")}
        </p>

        <div className="space-y-8 text-sm md:text-base leading-relaxed text-[var(--text-secondary)]">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 md:p-8">
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text-primary)] mb-3">
              1. Coleta e Finalidade dos Dados
            </h2>
            <p>
              Respeitamos a privacidade das suas reflexões. Coletamos apenas as informações necessárias para operar o serviço:
            </p>
            <ul className="list-disc pl-5 mt-3 space-y-1">
              <li>Dados de conta: nome, e-mail e foto de perfil (quando autenticado via Google).</li>
              <li>Dados de uso: histórico de mensagens salvas, anotações do Diário de Reflexões e configurações de voz do mentor.</li>
              <li>Dados de pagamento: processados de forma criptografada diretamente pelos provedores de pagamento (Mercado Pago / Stripe). Não armazenamos números completos de cartão em nossos servidores.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 md:p-8">
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text-primary)] mb-3">
              2. Sigilo das Conversas e Não Compartilhamento
            </h2>
            <p>
              Suas conversas e reflexões no Diário são privadas e associadas exclusivamente à sua conta. <strong>Não vendemos, alugamos nem repassamos seus dados pessoais ou diários de reflexão para terceiros.</strong>
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 md:p-8">
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text-primary)] mb-3">
              3. Cookies e Armazenamento Local
            </h2>
            <p>
              Utilizamos `localStorage` e cookies estritamente necessários para manter seu login ativo, lembrar suas preferências de idioma (`pt`, `en`, `es`) e o tema do sistema (claro/escuro).
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 md:p-8">
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text-primary)] mb-3">
              4. Seus Direitos e Exclusão de Conta
            </h2>
            <p>
              Você possui o direito de solicitar a exclusão completa dos seus dados armazenados em nossos servidores a qualquer momento. Para solicitar o encerramento da conta e a remoção de dados, entre em contato através dos canais oficiais do Aurélio.
            </p>
          </section>
        </div>

        <footer className="mt-14 border-t border-[var(--border)] pt-8 text-center text-xs text-[var(--text-muted)]">
          {t("landing.brand")} · {t("privacy.footerNote")}
        </footer>
      </div>
    </div>
  );
}
