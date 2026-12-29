import { useEffect, useState } from "react";
import {
  Header,
  WordsTab,
  TrainTab,
  FoldersPage,
  PrivacyPage,
  TermsPage,
  VerbsPage,
} from "./ui";
import { useCloudWordsQuery, useYandexProfileQuery } from "./api";
import { type TabId } from "./types";

type Route = "app" | "privacy" | "terms";

const readRoute = (): Route => {
  const h = window.location.hash.replace(/^#/, "");
  if (h === "privacy") return "privacy";
  if (h === "terms") return "terms";
  return "app";
};

const CloudSync = () => {
  useYandexProfileQuery();
  useCloudWordsQuery();
  return null;
};

export const App = () => {
  const [route, setRoute] = useState<Route>(readRoute);
  const [tab, setTab] = useState<TabId>("words");

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  /* Правовые страницы рендерим вне StoreProvider:
     им не нужны ни слова, ни обращение к Диску. */
  if (route === "privacy") return <PrivacyPage />;
  if (route === "terms") return <TermsPage />;

  return (
    <div className="mx-auto flex flex-col md:flex-row max-w-[1120px] justify-center px-3.5 pt-4 pb-[calc(108px+env(safe-area-inset-bottom))] desk:max-w-[calc(1120px+var(--sidebar))] desk:pr-9 desk:pb-[60px] desk:pl-[calc(var(--sidebar)+36px)] desk:pt-8">
      <CloudSync />
      <Header tab={tab} onTab={setTab} />
      {tab === "words" && <WordsTab />}
      {tab === "train" && <TrainTab />}
      {tab === "folders" && <FoldersPage />}
      {tab === "verbs" && <VerbsPage />}
    </div>
  );
};
