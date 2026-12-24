import { useHeader } from "../../hooks";
import type { TabId } from "../../types";
import { Brand } from "./brand";
import { CloudPanel } from "./cloud-panel";
import { Tabs } from "./tabs";
import { ThemeToggle } from "./theme-toggle";

type Props = {
  tab: TabId;
  onTab: (tab: TabId) => void;
};

export const Header = ({ tab, onTab }: Props) => {
  const { account, theme } = useHeader();

  return (
    <header className="mb-[18px] flex flex-wrap items-center gap-3 desk:fixed desk:inset-y-0 desk:left-0 desk:z-10 desk:m-0 desk:flex desk:w-[264px] desk:flex-col desk:flex-nowrap desk:items-stretch desk:overflow-y-auto desk:border-r desk:border-line desk:bg-card desk:px-[18px] desk:pt-7 desk:pb-5">
      <Brand />
      <Tabs tab={tab} onTab={onTab} />
      <CloudPanel {...account} />
      <ThemeToggle isDark={theme.isDark} onToggle={theme.toggle} />
    </header>
  );
};
