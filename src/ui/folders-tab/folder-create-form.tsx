import { useFolderCreate } from "../../hooks";
import { BUTTON_PRIMARY, CARD, FIELD } from "../../constants";

export const FolderCreateForm = () => {
  const { name, setName, onSubmit } = useFolderCreate();

  return (
    <form
      className={CARD + " mb-4 flex flex-wrap items-center gap-2.5"}
      onSubmit={onSubmit}
      autoComplete="off"
    >
      <input
        className={FIELD + " min-h-11.5 grow basis-55 max-[520px]:basis-full"}
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Название новой папки"
        aria-label="Название новой папки"
        autoComplete="off"
      />
      <button
        className={
          BUTTON_PRIMARY +
          " min-h-11.5 flex-none max-[520px]:grow max-[520px]:basis-full"
        }
        type="submit"
      >
        Создать папку
      </button>
    </form>
  );
};
