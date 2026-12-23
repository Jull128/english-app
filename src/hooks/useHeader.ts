import { useCloudAccount } from "./useCloudAccount";
import { useTheme } from "./useTheme";

export const useHeader = () => {
  const account = useCloudAccount();
  const theme = useTheme();

  return { account, theme };
};
