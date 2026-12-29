import { useVerbsStore, useWordsStore } from "~/store";
import { useSignOut } from "./yandex";
import { useMutation } from "@tanstack/react-query";
import { deleteCloudWords } from "../service";

export const useDeleteCloudMutation = () => {
  const resetWords = useWordsStore.use.reset();
  const clearVerbs = useVerbsStore.use.clearAll();
  const signOut = useSignOut();

  return useMutation({
    mutationFn: () => deleteCloudWords(),
    onSuccess: () => {
      resetWords();
      clearVerbs();
      signOut();
    },
  });
};
