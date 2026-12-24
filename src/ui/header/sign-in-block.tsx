import { legalHref } from "../../constants";

type Props = {
  busy: boolean;
  onSignIn: () => void;
  onRetry: () => void;
  failed: boolean;
};

export const SignInBlock = ({ busy, onSignIn, onRetry, failed }: Props) => (
  <>
    <button className="md-block" disabled={busy} onClick={onSignIn}>
      Войти в Яндекс
    </button>

    <p className="text-[11px] leading-[1.45] text-muted">
      Нажимая «Войти», вы принимаете{" "}
      <a className="underline hover:text-accent" href={legalHref("terms")}>
        Условия использования
      </a>{" "}
      и{" "}
      <a className="underline hover:text-accent" href={legalHref("privacy")}>
        Политику конфиденциальности
      </a>
      .
    </p>

    {failed && (
      <button className="md-block" disabled={busy} onClick={onRetry}>
        Повторить синхронизацию
      </button>
    )}
  </>
);
