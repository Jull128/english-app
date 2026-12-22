import { useState } from "react";
import { StoreProvider } from "./store";
import { Header, TabId, WordsTab, TrainTab, FoldersTab } from "./ui";

export default function App() {
  const [tab, setTab] = useState<TabId>("words");

  return (
    <StoreProvider>
      <div className="app">
        <Header tab={tab} onTab={setTab} />
        {tab === "words" && <WordsTab />}
        {tab === "train" && <TrainTab />}
        {tab === "folders" && <FoldersTab />}
      </div>
    </StoreProvider>
  );
}
