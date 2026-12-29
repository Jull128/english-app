import { CatFace } from "../../assets";
import type { IrregularVerb } from "../../types";
import type { VerbEditState } from "../../hooks";
import { VerbRow } from "./verb-row";

type Props = {
  verbs: IrregularVerb[];
  selected: Set<string>;
  emptyText: string;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  edit: VerbEditState;
};

export const VerbList = ({
  verbs,
  selected,
  emptyText,
  onToggle,
  onDelete,
  edit,
}: Props) => {
  if (verbs.length === 0) {
    return (
      <div className="flex flex-col items-center px-4 py-11 text-center">
        <CatFace
          className="box-content rounded-[28px] bg-accent-soft p-5 text-accent"
          width={56}
          height={56}
        />
        <p className="mt-3 max-w-[340px] text-[15px] text-muted">{emptyText}</p>
      </div>
    );
  }

  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {verbs.map((verb) => (
        <VerbRow
          key={verb.id}
          verb={verb}
          selected={selected.has(verb.id)}
          onToggle={onToggle}
          onDelete={onDelete}
          edit={edit}
        />
      ))}
    </ul>
  );
};
