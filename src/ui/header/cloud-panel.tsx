import type { CloudState } from "../../types";
import { AccountActions } from "./account-actions";
import { CloudStatus } from "./cloud-status";
import { SignInBlock } from "./sign-in-block";

type Props = {
  cloudState: CloudState;
  signedIn: boolean;
  failed: boolean;
  canSignIn: boolean;
  busy: boolean;
  title: string | undefined;
  who: string;
  signIn: () => void;
  signOut: () => void;
  syncNow: () => void;
  deleteAccount: () => void;
};

export const CloudPanel = ({
  cloudState,
  signedIn,
  failed,
  canSignIn,
  busy,
  title = "",
  who,
  signIn,
  signOut,
  syncNow,
  deleteAccount,
}: Props) => (
  <div className="order-3 flex w-full flex-col gap-2.5 desk:order-0 desk:mt-auto desk:rounded-[18px] desk:bg-panel desk:p-3.5">
    <div className="flex flex-col gap-2">
      <CloudStatus state={cloudState} title={title} />

      {signedIn && (
        <span className="w-full truncate text-sm text-muted" title={title}>
          {who}
        </span>
      )}
    </div>

    {canSignIn && (
      <SignInBlock
        busy={busy}
        failed={failed}
        onSignIn={signIn}
        onRetry={syncNow}
      />
    )}

    {signedIn && (
      <AccountActions
        busy={busy}
        onSignOut={signOut}
        onDeleteAccount={deleteAccount}
      />
    )}
  </div>
);
