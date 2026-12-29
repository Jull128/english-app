import { useTabStatus } from "../../hooks";

export const StatusLine = () => {
  const { status } = useTabStatus();
  if (!status) return null;

  return (
    <p
      className={
        "mb-4 rounded-xl px-4 py-3 text-sm font-medium " +
        (status.kind === "ok" ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad")
      }
      role="status"
    >
      {status.text}
    </p>
  );
};
