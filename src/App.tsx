import { useState } from "react";
import { StoreProvider } from "./store";
import { Header, TabId, WordsTab, TrainTab, FoldersTab } from "./ui";

export default function App() {
  const [tab, setTab] = useState<TabId>("words");

  return (
    <StoreProvider>
      <div className="mx-auto flex flex-col md:flex-row max-w-280 justify-center px-3.5 pt-4 pb-[calc(108px+env(safe-area-inset-bottom))] desk:max-w-[calc(1120px+var(--sidebar))] desk:pr-9 desk:pb-[60px] desk:pl-[calc(var(--sidebar)+36px)] desk:pt-8">
        <Header tab={tab} onTab={setTab} />
        {tab === "words" && <WordsTab />}
        {tab === "train" && <TrainTab />}
        {tab === "folders" && <FoldersTab />}
      </div>
    </StoreProvider>
  );
}
