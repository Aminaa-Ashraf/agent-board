import Link from "next/link";
import { notFound } from "next/navigation";
import { decideGate } from "@/app/actions";
import { Poller } from "@/components/poller";
import { Shell } from "@/components/shell";
import { getRun, getSettings } from "@/lib/store";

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
              <b>waiting</b>
              First step will show here.
            </div>
          ) : (
            run.steps.map((step) => (
              <div className="row" key={step.id}>
                <b>
                  {step.kind} · {step.title}
                </b>
                {step.body ? <pre>{step.body}</pre> : null}
              </div>
            ))
          )}
          {run.error ? (
            <div className="row">
              <b>error</b>
              <pre>{run.error}</pre>
            </div>
          ) : null}
        </div>
        <aside className="panel">
          <div className="meta">
            <span className={`badge ${run.status}`}>{run.status}</span>
            <span>{run.model}</span>
            <span>
              {run.tokensIn} / {run.tokensOut} tokens
            </span>
          </div>
          {run.pending ? (
            <form action={decideGate} style={{ marginTop: 16 }}>
              <h2>Needs approval</h2>
              <p style={{ margin: "0 0 8px", fontSize: 14 }}>
                Write <code>{run.pending.path}</code>
              </p>
              {run.pending.reason ? (
                <p className="side-note" style={{ margin: "0 0 10px" }}>
                  {run.pending.reason}
                </p>
              ) : null}
              <pre className="preview">{run.pending.content}</pre>
              <input type="hidden" name="id" value={run.id} />
              <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
                <button className="btn hold" name="allow" value="1">
                  Allow write
                </button>
                <button className="btn stop" name="allow" value="0">
                  Deny
                </button>
              </div>
            </form>
          ) : (
            <>
              <h2 style={{ marginTop: 16 }}>Approval</h2>
              <p className="side-note" style={{ margin: 0 }}>
                {live
                  ? "The agent is working. File writes will pause here."
                  : run.summary || "Nothing waiting."}
              </p>
            </>
          )}
          <p style={{ marginTop: 18 }}>
            <Link href="/">← All runs</Link>
          </p>
        </aside>
      </div>
    </Shell>
  );
}
