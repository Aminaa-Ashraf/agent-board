import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogle } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import type { Provider } from "./types";
import {
  generateText,
  stepCountIs,
  tool,
  type ModelMessage,
} from "ai";
import { z } from "zod";
import { decryptSecret } from "./crypto";
import { listSandbox, readSandbox, writeSandbox } from "./sandbox";
import { getRun, getSettings, patchRun, pushStep } from "./store";

function modelFor(provider: Provider, model: string, apiKey: string) {
  if (provider === "anthropic") {
    return createAnthropic({ apiKey })(model);
  }
  if (provider === "google") {
    return createGoogle({ apiKey })(model);
  }
  return createOpenAI({ apiKey })(model);
}

function tools() {
  return {
    list_files: tool({
      description: "List files in the local sandbox folder.",
      inputSchema: z.object({
        dir: z.string().optional().describe("Relative folder. Default is the sandbox root."),
      }),
      execute: async ({ dir }) => {
        const files = listSandbox(dir || ".");
        return files.length ? files.join("\n") : "(empty)";
      },
    }),
    read_file: tool({
      description: "Read a UTF-8 file from the sandbox.",
      inputSchema: z.object({ path: z.string() }),
      execute: async ({ path }) => readSandbox(path),
    }),
    write_file: tool({
      description:
        "Request a write to a sandbox file. A human must allow this before anything is saved.",
      inputSchema: z.object({
        path: z.string(),
        content: z.string(),
        reason: z.string().optional(),
      }),
    }),
    finish_job: tool({
      description: "Call when the job is complete or cannot continue.",
      inputSchema: z.object({ summary: z.string() }),
      execute: async ({ summary }) => ({ summary }),
    }),
  };
}

function recordUsage(
  id: string,
  usage: { inputTokens?: number; outputTokens?: number },
) {
  const run = getRun(id);
  if (!run) return;
  patchRun(id, {
    tokensIn: run.tokensIn + (usage.inputTokens ?? 0),
    tokensOut: run.tokensOut + (usage.outputTokens ?? 0),
  });
}

function ingestSteps(
  id: string,
  result: {
    text: string;
    steps: Array<{
      text: string;
      toolCalls: Array<{ toolName: string; input: unknown }>;
      toolResults: Array<{ toolName: string; output: unknown }>;
    }>;
  },
) {
  for (const step of result.steps) {
    if (step.text?.trim()) {
      pushStep(id, { kind: "thought", title: "Model", body: step.text.trim() });
    }
    for (const call of step.toolCalls) {
      pushStep(id, {
        kind: "tool",
        title: call.toolName,
        body: JSON.stringify(call.input, null, 2),
      });
    }
    for (const res of step.toolResults) {
      const body =
        typeof res.output === "string"
          ? res.output
          : JSON.stringify(res.output, null, 2);
      pushStep(id, { kind: "result", title: `${res.toolName} →`, body });
    }
  }
}

async function cycle(id: string, messages: ModelMessage[]) {
  const settings = getSettings();
  if (!settings.encryptedKey) {
    throw new Error("No API key in the key bay.");
  }
  const apiKey = decryptSecret(settings.encryptedKey);
  const result = await generateText({
    model: modelFor(settings.provider, settings.model, apiKey),
    system:
      "You operate a small local sandbox. Use list_files and read_file freely. " +
      "Any change to a file MUST go through write_file and wait for a human. " +
      "Do the user's job with as few steps as you can. When finished, call finish_job.",
    messages,
    tools: tools(),
    stopWhen: stepCountIs(8),
  });

  recordUsage(id, result.usage);
  ingestSteps(id, result);

  const nextMessages = [
    ...messages,
    ...(result.responseMessages as ModelMessage[]),
  ];

  const write = result.toolCalls.find((c) => c.toolName === "write_file");
  if (write && "input" in write) {
    const input = write.input as {
      path: string;
      content: string;
      reason?: string;
    };
    pushStep(id, {
      kind: "gate",
      title: "HOLD — write waiting",
      body: `${input.path}${input.reason ? `\n${input.reason}` : ""}`,
    });
    patchRun(id, {
      status: "awaiting",
      messages: nextMessages,
      pending: {
        toolCallId: write.toolCallId,
        path: input.path,
        content: input.content,
        reason: input.reason,
      },
    });
    return;
  }

  const finished = result.toolResults.find((r) => r.toolName === "finish_job");
  const summary =
    (finished &&
      typeof finished.output === "object" &&
      finished.output &&
      "summary" in finished.output &&
      String(finished.output.summary)) ||
    result.text.trim() ||
    "Job closed.";

  patchRun(id, {
    status: "done",
    messages: nextMessages,
    pending: undefined,
    summary,
  });
}

export async function processRun(id: string) {
  const run = getRun(id);
  if (!run) return;
  try {
    patchRun(id, { status: "running", error: undefined });
    pushStep(id, { kind: "thought", title: "Armed", body: run.goal });
    const messages: ModelMessage[] =
      run.messages.length > 0
        ? (run.messages as ModelMessage[])
        : [{ role: "user", content: run.goal }];
    await cycle(id, messages);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown fault.";
    pushStep(id, { kind: "fault", title: "Fault", body: message });
    patchRun(id, { status: "failed", error: message });
  }
}

export async function resolveGate(id: string, allow: boolean) {
  const run = getRun(id);
  if (!run?.pending) throw new Error("Nothing is waiting on this run.");

  const pending = run.pending;
  let toolOutput = "Human denied this write. Stop unless you can finish without it.";

  if (allow) {
    writeSandbox(pending.path, pending.content);
    toolOutput = `Wrote ${pending.path}.`;
    pushStep(id, {
      kind: "result",
      title: "ALLOWED",
      body: toolOutput,
    });
  } else {
    pushStep(id, {
      kind: "gate",
      title: "DENIED",
      body: pending.path,
    });
  }

  const toolMessage: ModelMessage = {
    role: "tool",
    content: [
      {
        type: "tool-result",
        toolCallId: pending.toolCallId,
        toolName: "write_file",
        output: { type: "text", value: toolOutput },
      },
    ],
  };

  const messages = [...(run.messages as ModelMessage[]), toolMessage];
  patchRun(id, {
    pending: undefined,
    messages,
    status: allow ? "running" : "denied",
  });

  if (!allow) {
    patchRun(id, { summary: "Write was denied. Run stopped." });
    return;
  }

  await cycle(id, messages);
}
