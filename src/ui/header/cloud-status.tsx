import { CloudIcon } from "../../assets";
import type { CloudState } from "../../types";

type Props = {
  state: CloudState;
  title: string;
};

const ROW = "inline-flex min-w-0 items-center gap-[7px] text-sm font-medium";

export const CloudStatus = ({ state, title }: Props) => {
  switch (state) {
    case "disabled":
      return (
        <span className={ROW + " text-muted"} title={title}>
          <CloudIcon width={16} height={16} />
          <span className="truncate">Облако отключено</span>
        </span>
      );

    case "syncing":
      return (
        <span className={ROW + " text-accent"} title={title}>
          <CloudIcon width={16} height={16} />
          <span className="truncate">Синхронизация…</span>
        </span>
      );

    case "ready":
      return (
        <span className={ROW + " text-ok"} title={title}>
          <CloudIcon width={16} height={16} />
          <span className="truncate">Сохранено в облаке</span>
        </span>
      );

    case "error":
      return (
        <span className={ROW + " text-bad"} title={title}>
          <CloudIcon width={16} height={16} />
          <span className="truncate">Ошибка синхронизации</span>
        </span>
      );

    default:
      return (
        <span className={ROW + " text-accent"} title={title}>
          <CloudIcon width={16} height={16} />
          <span className="truncate">Облако доступно</span>
        </span>
      );
  }
};
