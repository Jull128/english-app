import type { ReactNode } from "react";
import type { TabId } from "../types";

const TabIcon = ({ children }: { children: ReactNode }) => (
  <svg
    width={21}
    height={21}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const TABS: Array<{ id: TabId; label: string; icon: ReactNode }> = [
  {
    id: "words",
    label: "Слова",
    icon: (
      <TabIcon>
        <path d="M12 6v14M3 5h5a4 4 0 0 1 4 3 4 4 0 0 1 4-3h5v13h-6a3 3 0 0 0-3 2 3 3 0 0 0-3-2H3z" />
      </TabIcon>
    ),
  },
  {
    id: "train",
    label: "Тренировка",
    icon: (
      <TabIcon>
        <path d="M13 2 4 14h7l-1 8 10-13h-7z" />
      </TabIcon>
    ),
  },
  {
    id: "folders",
    label: "Папки",
    icon: (
      <TabIcon>
        <path d="M3 6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      </TabIcon>
    ),
  },
];
