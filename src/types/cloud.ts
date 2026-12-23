export type CloudUser = {
  uid: string;
  email: string;
  name: string;
};

export type CloudPayload = {
  words: unknown[];
  folders: string[];
  updatedAt?: number | undefined;
};

export type CloudLink = {
  href: string;
  method: "GET" | "PUT";
  templated: boolean;
  operationId?: string | undefined;
};

export type CloudState =
  | "disabled"
  | "signedOut"
  | "syncing"
  | "ready"
  | "error";
