import { useCallback, useState, type FormEvent } from "react";
import { useTabStatus } from "./use-tab-status";
import { useVerbsStore } from "../store";
import { useSaveCloudMutation } from "~/api";

export const useVerbsForm = () => {
  const { mutateAsync: saveCloud } = useSaveCloudMutation();
  const addVerb = useVerbsStore.use.addVerb();
  const { push } = useTabStatus();
  const [base, setBase] = useState("");
  const [past, setPast] = useState("");
  const [participle, setParticiple] = useState("");
  const [ru, setRu] = useState("");

  const onSubmit = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      const result = addVerb({ base, past, participle, ru });

      if (result === "empty") {
        push({ kind: "bad", text: "Заполните все четыре поля." });
        return;
      }

      if (result === "dupe") {
        push({ kind: "bad", text: "Такой глагол уже есть." });
        return;
      }

      push({ kind: "ok", text: "Глагол добавлен." });
      saveCloud();

      setBase("");
      setPast("");
      setParticiple("");
      setRu("");
    },
    [addVerb, base, participle, past, push, ru],
  );

  const reset = useCallback(() => {
    setBase("");
    setPast("");
    setParticiple("");
    setRu("");
  }, []);

  return {
    base,
    setBase,
    past,
    setPast,
    participle,
    setParticiple,
    ru,
    setRu,
    onSubmit,
    reset,
  };
};
