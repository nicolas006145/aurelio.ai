import { useState, memo } from "react";
import { Plus, Trash2, LogOut, X, BookMarked, ChevronDown, Sparkles, CreditCard, MoreVertical, Pencil, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useThemes, themeOf } from "@/lib/themes";
import { SubscriptionBell } from "@/components/SubscriptionBell";
import { useI18n } from "@/i18n/I18nContext";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

const STATUE =
  "https://images.unsplash.com/photo-1601887389937-0b02c26b602c?crop=entropy&cs=srgb&fm=jpg&w=200&q=80";

const ConversationItem = memo(function ConversationItem({ c, active, onSelect, onRename, onRequestDelete, hasPending, hasNew, t }) {
  const { Icon } = themeOf(c.theme, t);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(c.title || "");
  const savedTitle = (c.title || "").trim();
  const displayTitle = savedTitle || t("chat.sidebar.newConversation");

  const commit = () => {
    const v = value.trim();
    setEditing(false);
    if (v && v !== savedTitle) onRename(c.id, v);
  };
  const cancel = () => {
    setEditing(false);
    setValue(c.title || "");
  };

  if (editing) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-card)]">
        <Icon size={15} className="shrink-0 text-[var(--text-muted)]" />
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") cancel();
          }}
          onBlur={commit}
          aria-label={t("chat.sidebar.rename")}
          className="flex-1 min-w-0 rounded-md border border-[var(--border-accent)] bg-[var(--bg-main)] px-2 py-1 text-sm text-[var(--text-primary)] outline-none"
        />
        <button
          onMouseDown={(e) => e.preventDefault()}
          onClick={commit}
          aria-label={t("chat.sidebar.rename")}
          className="shrink-0 text-[var(--terracotta)]"
        >
          <Check size={15} />
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="chat-history-item"
      onClick={() => onSelect(c.id)}
      className={`group relative flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
        active
          ? "bg-[var(--bg-card)] text-[var(--text-primary)]"
          : "text-[var(--text-secondary)] hover:bg-[var(--bg-card)]/60"
      }`}
    >
      <Icon size={15} className="shrink-0 text-[var(--text-muted)]" />
      <span key={displayTitle} title={displayTitle} className="flex-1 truncate text-sm animate-in fade-in duration-500">
        {displayTitle}
      </span>
      {hasPending && (
        <span className="grid place-items-center shrink-0 h-2.5 w-2.5 rounded-full bg-[var(--terracotta)] animate-pulse" title={t("chat.sidebar.responding")} />
      )}
      {!hasPending && hasNew && (
        <span className="grid place-items-center shrink-0 h-2 w-2 rounded-full bg-green-500" title={t("chat.sidebar.newReply")} />
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            data-testid="chat-history-menu"
            onClick={(e) => e.stopPropagation()}
            aria-label={t("chat.sidebar.actions")}
            title={t("chat.sidebar.actions")}
            className="shrink-0 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-opacity opacity-0 group-hover:opacity-100 focus:opacity-100 data-[state=open]:opacity-100"
          >
            <MoreVertical size={15} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[10rem]">
          <DropdownMenuItem onSelect={() => { setValue(c.title || ""); setEditing(true); }}>
            <Pencil size={14} /> {t("chat.sidebar.rename")}
          </DropdownMenuItem>
          <DropdownMenuItem
            data-testid="chat-history-delete"
            onSelect={() => onRequestDelete(c.id)}
            className="text-red-400 focus:text-red-400"
          >
            <Trash2 size={14} /> {t("chat.sidebar.delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
});

function ThemeGroup({ theme, items, activeId, onSelect, onRename, onRequestDelete, pendingMap, newMap, t }) {
  const [open, setOpen] = useState(true);
  const { label, Icon } = themeOf(theme, t);
  return (
    <div data-testid={`theme-group-${theme}`}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)] hover:text-[var(--terracotta)] transition-colors"
      >
        <Icon size={12} />
        <span className="flex-1 text-left">{label}</span>
        <span className="font-mono-jb">{items.length}</span>
        <ChevronDown size={12} className={`transition-transform ${open ? "" : "-rotate-90"}`} />
      </button>
      {open &&
          items.map((c) => (
            <ConversationItem
              key={c.id}
              c={c}
              active={activeId === c.id}
              onSelect={onSelect}
              onRename={onRename}
              onRequestDelete={onRequestDelete}
              hasPending={pendingMap?.[c.id]}
              hasNew={newMap?.[c.id]}
              t={t}
            />
          ))}
    </div>
  );
}

function maskEmail(email) {
  if (!email) return "";
  const [local, domain = ""] = email.split("@");
  if (!local) return email;
  if (local.length <= 2) {
    return `${local[0] || ""}***@${domain}`;
  }
  const visibleStart = Math.min(2, local.length);
  const visibleEnd = local.length >= 5 ? 1 : 0;
  const masked = local.slice(0, visibleStart) + "***" + (visibleEnd ? local.slice(-visibleEnd) : "");
  return `${masked}@${domain}`;
}

export function Sidebar({
  open,
  onClose,
  conversations,
  activeId,
  onSelect,
  onNew,
  onRename,
  onRequestDelete,
  onOpenJournal,
  user,
  onLogout,
  pendingByConversation,
  newByConversation,
}) {
  const { t } = useI18n();
  const THEMES = useThemes();
  const [filter, setFilter] = useState("all");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const requestDelete = (id) => {
    setPendingDelete(id);
    setConfirmOpen(true);
  };
  const confirmDelete = () => {
    if (pendingDelete && onRequestDelete) onRequestDelete(pendingDelete);
    setConfirmOpen(false);
    setPendingDelete(null);
  };
  const deleteTitle = conversations.find((c) => c.id === pendingDelete)?.title?.trim();
  const usedThemes = THEMES.filter((th) => conversations.some((c) => themeOf(c.theme, t).id === th.id));
  const visible = filter === "all" ? conversations : conversations.filter((c) => themeOf(c.theme, t).id === filter);
  const navigate = useNavigate();
  const sub = user?.subscription?.subscription || user?.subscription;
  const planLabel = sub?.plan_name || user?.plan?.name || sub?.plan?.name || t("common.free");
  const isPaid = sub?.status === "active" || sub?.status === "ativo" || (sub?.plan_id && sub?.plan_id !== "free");
  const userEmailMasked = user?.email_masked || maskEmail(user?.email);
  const primaryLine = user?.name?.trim() ? user.name : userEmailMasked;
  const paidPlanLabel = planLabel && planLabel !== t("common.free") ? planLabel : null;
  const secondaryLine = user?.name?.trim()
    ? userEmailMasked
    : (paidPlanLabel ? paidPlanLabel : t("common.free"));
  const subscription = sub || null;

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={onClose} />}
      <aside
        className={`fixed md:static z-40 top-0 left-0 h-full w-[280px] shrink-0 bg-[var(--bg-surface)] border-r border-[var(--border)] flex flex-col transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-4">
          <div className="flex items-center gap-3">
            <img src={STATUE} alt={user?.voice_config?.persona_name || t("landing.brand")} className="h-9 w-9 rounded-full object-cover border border-[var(--border-accent)]" />
            <div className="leading-tight">
              <div className="font-serif-display text-xl font-semibold text-[var(--text-primary)]">
                {user?.voice_config?.persona_name || t("landing.brand")}
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">{t("chat.sidebar.mentorLabel")}</div>
            </div>
          </div>
          <button className="md:hidden text-[var(--text-muted)]" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="px-4 space-y-2">
          <button
            data-testid="chat-new-conversation-button"
            onClick={onNew}
            className="w-full flex items-center gap-2 justify-center rounded-full border border-[var(--border-accent)] text-[var(--terracotta)] py-2.5 text-sm font-medium hover:bg-[var(--terracotta)] hover:text-[#0f0e0d] transition-colors"
          >
            <Plus size={16} /> {t("chat.sidebar.newConversation")}
          </button>
          <button
            data-testid="open-journal-button"
            onClick={onOpenJournal}
            className="w-full flex items-center gap-2 justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] py-2.5 text-sm font-medium hover:border-[var(--border-accent)] hover:text-[var(--text-primary)] transition-colors"
          >
            <BookMarked size={16} /> {t("chat.sidebar.journal")}
          </button>
        </div>

        <div className="px-4 mt-6 mb-2 flex items-center justify-between">
          <span className="eyebrow">{t("chat.sidebar.conversationsByTheme")}</span>
        </div>
        {usedThemes.length > 1 && (
          <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto scrollbar-none">
            {[{ id: "all", label: t("common.all") }, ...usedThemes].map((th) => (
              <button
                key={th.id}
                data-testid={`theme-filter-${th.id}`}
                onClick={() => setFilter(th.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] border transition-colors ${
                  filter === th.id
                    ? "border-[var(--border-accent)] text-[var(--terracotta)]"
                    : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {th.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-3 space-y-2 pb-2">
          {conversations.length === 0 && (
            <p className="px-2 text-sm text-[var(--text-muted)] leading-relaxed">
              {t("chat.sidebar.emptyState")}
            </p>
          )}
          {filter === "all"
            ? THEMES.map((th) => {
                const items = visible.filter((c) => themeOf(c.theme, t).id === th.id);
                if (!items.length) return null;
                return (
                  <ThemeGroup
                    key={th.id}
                    theme={th.id}
                    items={items}
                    activeId={activeId}
                    onSelect={onSelect}
                    onRename={onRename}
                    onRequestDelete={requestDelete}
                    pendingMap={pendingByConversation}
                    newMap={newByConversation}
                    t={t}
                  />
                );
              })
            : visible.map((c) => (
                <ConversationItem
                  key={c.id}
                  c={c}
                  active={activeId === c.id}
                  onSelect={onSelect}
                  onRename={onRename}
                  onRequestDelete={requestDelete}
                  hasPending={pendingByConversation?.[c.id]}
                  hasNew={newByConversation?.[c.id]}
                  t={t}
                />
              ))}
        </div>

        <div className="border-t border-[var(--border)] p-4 space-y-3">
          <button
            data-testid="sidebar-my-plan-button"
            onClick={() => navigate("/meu-plano")}
            className="w-full flex items-center gap-2 justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] py-2.5 text-sm font-medium hover:border-[var(--border-accent)] hover:text-[var(--text-primary)] transition-colors"
          >
            <CreditCard size={16} /> {t("chat.sidebar.myPlan")}
          </button>
          {!isPaid && (
            <button
              data-testid="sidebar-upgrade-button"
              onClick={() => navigate("/planos")}
              className="w-full rounded-xl border border-[var(--border-accent)] bg-[var(--terracotta)]/10 px-3 py-2.5 text-left hover:bg-[var(--terracotta)]/15 transition-colors"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Sparkles size={14} className="text-[var(--terracotta)] shrink-0" />
                <span className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[var(--terracotta)]">{t("chat.sidebar.freePlanUpgrade")}</span>
              </div>
              <p className="text-[12px] leading-snug text-[var(--text-secondary)]">
                {t("chat.sidebar.freePlanMessages")}
              </p>
            </button>
          )}
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              {user?.picture ? (
                <img src={user.picture} alt="" className="h-9 w-9 rounded-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="h-9 w-9 rounded-full bg-[var(--terracotta)] text-[#0f0e0d] grid place-items-center font-semibold uppercase">
                  {(user?.name?.trim()?.[0]) || userEmailMasked?.[0] || "U"}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm truncate text-[var(--text-primary)] font-medium">{primaryLine || t("common.free")}</div>
              <div className="text-xs truncate text-[var(--text-muted)] flex items-center gap-1.5">
                {secondaryLine}
              </div>
            </div>
            <SubscriptionBell subscription={subscription} user={user} />
            <button
              data-testid="logout-button"
              onClick={onLogout}
              className="text-[var(--text-muted)] hover:text-[var(--terracotta)] transition-colors"
              aria-label={t("common.logout")}
              title={t("common.logout")}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="bg-[var(--bg-surface)] border-[var(--border)]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[var(--text-primary)]">
              {t("chat.sidebar.deleteTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[var(--text-secondary)]">
              {t("chat.sidebar.deleteDescription")}
              {deleteTitle ? ` "${deleteTitle}"` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[var(--border)] text-[var(--text-secondary)]">
              {t("chat.sidebar.cancelLabel")}
            </AlertDialogCancel>
            <AlertDialogAction
              data-testid="chat-history-delete-confirm"
              onClick={confirmDelete}
              className="bg-red-500 text-white hover:bg-red-600"
            >
              {t("chat.sidebar.deleteConfirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
