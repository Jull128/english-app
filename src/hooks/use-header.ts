import { useCloudAccount } from "./use-cloud-account";
import { useTheme } from "./use-theme";

export const useHeader = () => {
  const account = useCloudAccount();
  const theme = useTheme();

  return { account, theme };
};
