export type Provider = "openai" | "anthropic" | "google";

export type RunStatus =
  | "queued"
  | "running"
  | "awaiting"
  | "done"
  | "denied"
  | "failed";

export type Step = {
  id: string;
  kind: "thought" | "tool" | "result" | "gate" | "fault";
  title: string;
  body?: string;
  at: string;
};

export type PendingWrite = {
  toolCallId: string;
  path: string;
  content: string;
  reason?: string;
};

export type Run = {
  id: string;
  seq: number;
  goal: string;
  status: RunStatus;
  provider: Provider;
  model: string;
  steps: Step[];
  tokensIn: number;
  tokensOut: number;
  pending?: PendingWrite;
  messages: unknown[];
  summary?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
};

export type Settings = {
  provider: Provider;
  model: string;
  encryptedKey?: string;
  hasKey: boolean;
};

export type StoreFile = {
  settings: Omit<Settings, "hasKey">;
  runs: Run[];
  nextSeq: number;
};
