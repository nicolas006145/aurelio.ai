import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/i18n/I18nContext";

export default function Terms() {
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
          {t("terms.title")}
        </h1>
        <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-10">
          {t("terms.lastUpdated")}
        </p>

        <div className="space-y-8 text-sm md:text-base leading-relaxed text-[var(--text-secondary)]">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 md:p-8">
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text-primary)] mb-3">
              1. Natureza do Serviço e Isenção de Responsabilidade Médica
            </h2>
            <p>
              O <strong>Aurélio</strong> é uma plataforma interativa de mentoria de amadurecimento e desenvolvimento pessoal inspirada na filosofia estoica. O Aurélio <strong>não é um terapeuta clínico, psiquiatra, médico ou serviço de saúde mental</strong>.
            </p>
            <p className="mt-3">
              O serviço não substitui diagnóstico, tratamento profissional nem acompanhamento psicológico. Em situações de crise emocional, angústia severa, risco de auto-mutilação ou ideação suicida, procure ajuda imediatamente no <strong>Centro de Valorização da Vida (CVV — ligue 188 no Brasil)</strong> ou no serviço de emergência da sua região.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 md:p-8">
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text-primary)] mb-3">
              2. Cadastro, Uso Aceitável e Responsabilidade
            </h2>
            <p>
              Para utilizar os recursos salvos, o usuário pode criar uma conta por e-mail ou autenticação Google. O usuário concorda em manter a segurança de suas credenciais de acesso.
            </p>
            <p className="mt-3">
              É proibido utilizar a plataforma para gerar conteúdos ilegais, ofensivos, assédio ou tentativas de exploração do sistema. A plataforma se reserva o direito de suspender contas que violem estes termos.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 md:p-8">
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text-primary)] mb-3">
              3. Planos de Assinatura e Cancelamento
            </h2>
            <p>
              O Aurélio oferece opções de planos gratuitos e pagos (Fundador e Mentor) com limites diários de mensagens e vozes conforme detalhado na página de planos.
            </p>
            <p className="mt-3">
              O cancelamento da assinatura recorrente pode ser solicitado a qualquer momento pelo usuário através da tela "Minha Assinatura". Ao cancelar, o acesso aos benefícios pagos permanece ativo até o final do período vigente já pago.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-6 md:p-8">
            <h2 className="font-serif-display text-xl font-semibold text-[var(--text-primary)] mb-3">
              4. Propriedade Intelectual e Alterações nos Termos
            </h2>
            <p>
              A marca Aurélio, identidade visual, prompts de mentoria e software são de propriedade exclusiva da plataforma. Reservamo-nos o direito de atualizar estes termos periodicamente. O uso continuado após alterações constitui aceitação dos novos termos.
            </p>
          </section>
        </div>

        <footer className="mt-14 border-t border-[var(--border)] pt-8 text-center text-xs text-[var(--text-muted)]">
          {t("landing.brand")} · {t("terms.footerNote")}
        </footer>
      </div>
    </div>
  );
}
