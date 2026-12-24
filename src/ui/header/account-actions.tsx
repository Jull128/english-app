type Props = {
  busy: boolean;
  onSignOut: () => void;
  onDeleteAccount: () => void;
};

export const AccountActions = ({ busy, onSignOut, onDeleteAccount }: Props) => (
  <div className="flex flex-col flex-wrap gap-2">
    <button
      className="min-w-0 border border-black hover:bg-black/5 rounded-xl min-h-11.5 cursor-pointer"
      disabled={busy}
      onClick={onSignOut}
    >
      Выйти
    </button>

    <button
      disabled={busy}
      title="Удалить файл словаря из облака"
      onClick={onDeleteAccount}
      className="inline-flex min-h-11.5 flex-none cursor-pointer items-center justify-center rounded-xl border border-transparent bg-accent px-5 py-2.5 text-[15px] font-semibold text-accent-contrast transition hover:bg-accent-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-px disabled:cursor-default disabled:opacity-45 max-[520px]:flex-1 max-[520px]:basis-full"
      type="submit"
    >
      Удалить данные
    </button>
  </div>
);
