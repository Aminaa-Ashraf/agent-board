import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Check,
  FilePenLine,
  Hourglass,
  ShieldBan,
  Terminal,
  Wrench,
} from "lucide-react";
import { decideGate } from "@/app/actions";
import { Poller } from "@/components/poller";
import { Shell } from "@/components/shell";
import { getRun, getSettings } from "@/lib/store";
import type { Step } from "@/lib/types";

function StepIcon({ kind }: { kind: Step["kind"] }) {
  if (kind === "tool") return <Wrench size={14} />;
  if (kind === "result") return <Check size={14} />;
  if (kind === "gate") return <Hourglass size={14} />;
  if (kind === "fault") return <AlertTriangle size={14} />;
  return <Terminal size={14} />;
}

export default async function RunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const run = getRun(id);
  if (!run) notFound();
  const settings = getSettings();
  const live = run.status === "running" || run.status === "queued";

  return (
    <Shell
      title={`Run #${String(run.seq).padStart(3, "0")}`}
      subtitle={run.goal}
      keyOn={settings.hasKey}
      active="board"
    >
      <Poller active={live} />
      <div className="split">
        <div className="log">
          {run.steps.length === 0 ? (
            <div className="row">
              <span className="dot">
                <Activity size={14} />
              </span>
              <div>
                <b>waiting</b>
                First step will show here.
              </div>
            </div>
          ) : (
            run.steps.map((step) => (
              <div className="row" key={step.id}>
                <span className="dot">
                  <StepIcon kind={step.kind} />
                </span>
                <div>
                  <b>
                    {step.kind} · {step.title}
                  </b>
                  {step.body ? <pre>{step.body}</pre> : null}
                </div>
              </div>
            ))
          )}
          {run.error ? (
            <div className="row">
              <span className="dot">
                <AlertTriangle size={14} />
              </span>
              <div>
                <b>error</b>
                <pre>{run.error}</pre>
              </div>
            </div>
          ) : null}
        </div>
        <aside className="panel">
          <div className="meta">
            <span className={`badge ${run.status}`}>{run.status}</span>
            <span>{run.model}</span>
            <span>
              {run.tokensIn} / {run.tokensOut} tok
            </span>
          </div>
          {run.pending ? (
            <form action={decideGate} style={{ marginTop: 16 }}>
              <h2>
                <FilePenLine size={16} />
                Needs approval
              </h2>
              <p style={{ margin: "0 0 8px", fontSize: 14 }}>
                Write <code>{run.pending.path}</code>
              </p>
              {run.pending.reason ? (
                <p className="meta" style={{ margin: "0 0 10px" }}>
                  {run.pending.reason}
                </p>
              ) : null}
              <pre className="preview">{run.pending.content}</pre>
              <input type="hidden" name="id" value={run.id} />
              <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
                <button className="btn" name="allow" value="1">
                  <Check size={16} />
                  Allow write
                </button>
                <button className="btn stop" name="allow" value="0">
                  <ShieldBan size={16} />
                  Deny
                </button>
              </div>
            </form>
          ) : (
            <>
              <h2 style={{ marginTop: 16 }}>
                <Hourglass size={16} />
                Approval
              </h2>
              <p className="meta" style={{ margin: 0, display: "block" }}>
                {live
                  ? "Agent is working. File writes will pause here."
                  : run.summary || "Nothing waiting."}
              </p>
            </>
          )}
          <p style={{ marginTop: 18 }}>
            <Link href="/" className="meta">
              <ArrowLeft size={14} /> All runs
            </Link>
          </p>
        </aside>
      </div>
    </Shell>
  );
}
