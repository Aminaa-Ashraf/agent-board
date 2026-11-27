"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { encryptSecret } from "@/lib/crypto";
import { processRun, resolveGate } from "@/lib/agent";
import { createRun, getSettings, saveSettings } from "@/lib/store";
import type { Provider } from "@/lib/types";

export async function dispatchRun(formData: FormData) {
  const goal = String(formData.get("goal") ?? "").trim();
  if (!goal) return { error: "Write a job first." };
  const settings = getSettings();
  if (!settings.hasKey) return { error: "Load an API key in the key bay." };

  const run = createRun(goal);
  after(() => processRun(run.id));
  redirect(`/runs/${run.id}`);
}

export async function decideGate(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const allow = String(formData.get("allow") ?? "") === "1";
  await resolveGate(id, allow);
  revalidatePath(`/runs/${id}`);
  revalidatePath("/");
}

export async function saveKeyBay(formData: FormData) {
  const provider = String(formData.get("provider") ?? "openai") as Provider;
  const model = String(formData.get("model") ?? "gpt-4o-mini");
  const key = String(formData.get("key") ?? "").trim();
  saveSettings({
    provider,
    model,
    encryptedKey: key ? encryptSecret(key) : undefined,
    keepKey: true,
  });
  revalidatePath("/");
  revalidatePath("/settings");
  redirect("/");
}
