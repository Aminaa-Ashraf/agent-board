import Link from "next/link";
import { DispatchForm } from "@/components/dispatch-form";
import { Poller } from "@/components/poller";
import { Shell } from "@/components/shell";
import { getSettings, listRuns } from "@/lib/store";
import type { Run } from "@/lib/types";

function Column({ title, runs }: { title: string; runs: Run[] }) {
  return (
    <section className="col">
      <h2>
        {title} · {runs.length}
      </h2>
      {runs.map((run) => (
        <Link key={run.id} href={`/runs/${run.id}`} className="card">
          <div className="meta">
            <span>#{String(run.seq).padStart(3, "0")}</span>
            <span className={`badge ${run.status}`}>{run.status}</span>
          </div>
          <h3>{run.goal}</h3>
          <div className="meta" style={{ marginTop: 8 }}>
            <span>{run.model}</span>
            {run.pending ? <span>{run.pending.path}</span> : null}
          </div>
        </Link>
      ))}
    </section>
  );
}

export default function Home() {
  const runs = listRuns();
  const settings = getSettings();
  const live = runs.some((r) => r.status === "running" || r.status === "queued");

  const waiting = runs.filter(
    (r) => r.status === "awaiting" || r.status === "queued",
  );
  const running = runs.filter((r) => r.status === "running");
  const closed = runs.filter(
    (r) =>
      r.status === "done" || r.status === "denied" || r.status === "failed",
  );

  return (
    <Shell
      title="Runs"
      subtitle="Describe a job. Approve anything that changes a file."
      keyOn={settings.hasKey}
      active="board"
    >
      <Poller active={live} />
      <DispatchForm locked={!settings.hasKey} />
      {runs.length === 0 ? (
        <div className="board">
          <div className="empty">
            <div>
              <div className="stack" aria-hidden>
                <b />
                <b />
                <b />
              </div>
              <p>No runs yet.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="board">
          <Column title="Waiting" runs={waiting} />
          <Column title="Live" runs={running} />
          <Column title="Closed" runs={closed} />
        </div>
      )}
    </Shell>
  );
}
