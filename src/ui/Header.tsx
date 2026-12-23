import { CatFace, CloudIcon, Moon, Sun } from "../assets";
import { CLOUD_COLOR, CLOUD_COPY, CLOUD_TEXT } from "../constants";
import { LEGAL_META, legalHref } from "../constants";
import { useHeader } from "../hooks";
import type { TabId } from "../types";
import { TABS } from "./Tabs";

type Props = {
  tab: TabId;
  onTab: (tab: TabId) => void;
};

export const Header = ({ tab, onTab }: Props) => {
  const { account, theme } = useHeader();

  const {
    cloudState,
    signedIn,
    failed,
    canSignIn,
    busy,
    title,
    who,
    signIn,
    signOut,
    syncNow,
    deleteAccount,
  } = account;

  return (
    <header className="mb-[18px] flex flex-wrap items-center gap-3 desk:fixed desk:inset-y-0 desk:left-0 desk:z-10 desk:m-0 desk:flex desk:w-[264px] desk:flex-col desk:flex-nowrap desk:items-stretch desk:overflow-y-auto desk:border-r desk:border-line desk:bg-card desk:px-[18px] desk:pt-7 desk:pb-5">
      <div className="flex min-w-0 flex-1 items-center gap-3 desk:mb-6 desk:flex-none desk:px-1.5">
        <span className="grid size-[46px] flex-none place-items-center rounded-[15px] bg-accent-soft text-accent">
          <CatFace width={30} height={30} />
        </span>
        <h1 className="m-0 text-[17px] leading-[1.2] font-extrabold tracking-[-0.02em]">
          Тренажёр иностранных слов
        </h1>
      </div>

      <nav
        className="fixed right-3 bottom-[calc(12px+env(safe-area-inset-bottom))] left-3 z-20 flex gap-1 rounded-[22px] border border-line bg-card p-1.5 shadow-[0_12px_36px_rgba(30,10,20,0.2)] desk:static desk:flex-col desk:gap-1 desk:rounded-none desk:border-0 desk:bg-transparent desk:p-0 desk:shadow-none"
        aria-label="Основные разделы"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            className={
              "flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-[3px] rounded-[16px] px-1.5 py-2 text-xs font-semibold transition desk:flex-none desk:flex-row desk:gap-3 desk:rounded-[14px] desk:px-3.5 desk:py-[13px] desk:text-[15px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent " +
              (tab === t.id
                ? "bg-accent-soft text-accent"
                : "bg-transparent text-muted hover:bg-panel hover:text-ink")
            }
            type="button"
            aria-current={tab === t.id ? "page" : undefined}
            onClick={() => onTab(t.id)}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      {/* ================= аккаунт и облако ================= */}
      <div className="order-3 flex w-full flex-col gap-2.5 desk:order-0 desk:mt-auto desk:rounded-[18px] desk:bg-panel desk:p-3.5">
        <div className="flex items-center justify-between gap-2.5">
          <span
            className={
              "inline-flex min-w-0 items-center gap-[7px] text-[13px] font-medium " +
              CLOUD_COLOR[cloudState]
            }
            title={title}
          >
            <CloudIcon width={16} height={16} />
            <span className="truncate">{CLOUD_TEXT[cloudState]}</span>
          </span>

          {signedIn && (
            <span
              className="max-w-[130px] truncate text-[13px] text-muted"
              title={title}
            >
              {who}
            </span>
          )}
        </div>

        {canSignIn && (
          <>
            <button
              className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center rounded-xl border border-transparent bg-accent px-3.5 py-[7px] text-[13px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              disabled={busy}
              onClick={signIn}
            >
              {CLOUD_COPY.signIn}
            </button>

            <p className="text-[11px] leading-[1.45] text-muted">
              {CLOUD_COPY.legalPrefix}{" "}
              <a
                className="underline hover:text-accent"
                href={legalHref("terms")}
              >
                {LEGAL_META.terms.short}
              </a>{" "}
              {CLOUD_COPY.legalAnd}{" "}
              <a
                className="underline hover:text-accent"
                href={legalHref("privacy")}
              >
                {LEGAL_META.privacy.short}
              </a>
              .
            </p>
          </>
        )}

        {failed && (
          <button
            className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-card focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
            type="button"
            disabled={busy}
            onClick={syncNow}
          >
            {CLOUD_COPY.retry}
          </button>
        )}

        {signedIn && (
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-ink transition hover:border-line-strong hover:bg-panel focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              disabled={busy}
              onClick={signOut}
            >
              {CLOUD_COPY.signOut}
            </button>

            <button
              className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-xl border border-line bg-transparent px-3.5 py-[7px] text-[13px] font-semibold text-bad transition hover:border-bad hover:bg-bad-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45"
              type="button"
              title={CLOUD_COPY.deleteTitle}
              disabled={busy}
              onClick={deleteAccount}
            >
              {CLOUD_COPY.deleteData}
            </button>
          </div>
        )}
      </div>

      <button
        className="order-2 inline-flex size-11 flex-none cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border border-line bg-card p-0 text-sm font-semibold text-muted transition hover:border-accent hover:text-accent focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent desk:order-0 desk:w-full desk:justify-start desk:border-transparent desk:px-3.5"
        type="button"
        onClick={theme.toggle}
        aria-label={theme.label}
        title={theme.label}
      >
        {theme.isDark ? <Sun /> : <Moon />}
        <span className="hidden desk:inline">
          {theme.isDark ? "Светлая тема" : "Тёмная тема"}
        </span>
      </button>
    </header>
  );
};
