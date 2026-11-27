import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import type { Provider, Run, StoreFile } from "./types";

const FILE = join(process.cwd(), "data", "board.json");

const empty: StoreFile = {
  settings: { provider: "openai", model: "gpt-4o-mini" },
  runs: [],
  nextSeq: 1,
};

function ensure() {
  mkdirSync(dirname(FILE), { recursive: true });
}

function read(): StoreFile {
  try {
    return JSON.parse(readFileSync(FILE, "utf8")) as StoreFile;
  } catch {
    return structuredClone(empty);
  }
}

function write(data: StoreFile) {
  ensure();
  writeFileSync(FILE, JSON.stringify(data, null, 2));
}

export function getSettings() {
  const s = read().settings;
  return {
    provider: s.provider,
    model: s.model,
    hasKey: Boolean(s.encryptedKey),
    encryptedKey: s.encryptedKey,
  };
}

export function saveSettings(input: {
  provider: Provider;
  model: string;
  encryptedKey?: string;
  keepKey?: boolean;
}) {
  const data = read();
  data.settings.provider = input.provider;
  data.settings.model = input.model;
  if (input.encryptedKey) data.settings.encryptedKey = input.encryptedKey;
  if (!input.keepKey && !input.encryptedKey) {
    // leave existing key
  }
  write(data);
}

export function listRuns() {
  return read().runs.slice().sort((a, b) => b.seq - a.seq);
}

export function getRun(id: string) {
  return read().runs.find((r) => r.id === id) ?? null;
}

export function createRun(goal: string): Run {
  const data = read();
  const settings = data.settings;
  const now = new Date().toISOString();
  const run: Run = {
    id: crypto.randomUUID(),
    seq: data.nextSeq++,
    goal: goal.trim(),
    status: "queued",
    provider: settings.provider,
    model: settings.model,
    steps: [],
    tokensIn: 0,
    tokensOut: 0,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
  data.runs.unshift(run);
  write(data);
  return run;
}

export function patchRun(id: string, patch: Partial<Run>) {
  const data = read();
  const idx = data.runs.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  data.runs[idx] = {
    ...data.runs[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  write(data);
  return data.runs[idx];
}

export function pushStep(
  id: string,
  step: Omit<Run["steps"][number], "id" | "at">,
) {
  const data = read();
  const run = data.runs.find((r) => r.id === id);
  if (!run) return null;
  run.steps.push({
    ...step,
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
  });
  run.updatedAt = new Date().toISOString();
  write(data);
  return run;
}
