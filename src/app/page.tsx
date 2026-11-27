import type { ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  CheckCircle2,
  ChevronRight,
  Clock,
  FilePenLine,
  Hourglass,
  KeyRound,
  Play,
  ShieldCheck,
} from "lucide-react";
import { DispatchForm } from "@/components/dispatch-form";
import { Poller } from "@/components/poller";
import { Shell } from "@/components/shell";
import { getSettings, listRuns } from "@/lib/store";
import type { Run, RunStatus } from "@/lib/types";

function StatusIcon({ status }: { status: RunStatus }) {
  if (status === "awaiting" || status === "queued") return <Hourglass size={13} />;
  if (status === "running") return <Activity size={13} />;
  if (status === "done") return <CheckCircle2 size={13} />;
  return <ShieldCheck size={13} />;
}

function Column({
  title,
  icon,
  runs,
}: {
  title: string;
  icon: ReactNode;
  runs: Run[];
}) {
  return (
    <section>
      <h2 className="col-head">
        {icon}
        {title}
        <b>{runs.length}</b>
      </h2>
      {runs.map((run) => (
        <Link key={run.id} href={`/runs/${run.id}`} className="card">
          <div className="meta">
            <span>#{String(run.seq).padStart(3, "0")}</span>
            <span className={`badge ${run.status}`}>
              <StatusIcon status={run.status} />
              {run.status}
            </span>
          </div>
          <h3>{run.goal}</h3>
          <div className="meta">
            <span>{run.model}</span>
            {run.pending ? (
              <span>
                <FilePenLine size={12} /> {run.pending.path}
              </span>
            ) : null}
            <ChevronRight size={14} style={{ marginLeft: "auto" }} />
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
  const waiting = runs.filter((r) => r.status === "awaiting" || r.status === "queued");
  const running = runs.filter((r) => r.status === "running");
  const closed = runs.filter(
    (r) => r.status === "done" || r.status === "denied" || r.status === "failed",
  );

  return (
    <Shell
      title="Control room"
      subtitle="Launch a job. Approve every file write."
      keyOn={settings.hasKey}
      active="board"
    >
      <Poller active={live} />
      <div className="stats">
        <div className="stat wait">
          <div className="ico">
            <Clock size={18} />
          </div>
          <div>
            <strong>{waiting.length}</strong>
            <span>Waiting</span>
          </div>
        </div>
        <div className="stat live">
          <div className="ico">
            <Activity size={18} />
          </div>
          <div>
            <strong>{running.length}</strong>
            <span>Live</span>
          </div>
        </div>
        <div className="stat done">
          <div className="ico">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <strong>{closed.length}</strong>
            <span>Closed</span>
          </div>
        </div>
      </div>
      <DispatchForm locked={!settings.hasKey} />
      {runs.length === 0 ? (
        <div className="empty">
          <div>
            <div className="orb">
              <Play size={28} fill="currentColor" />
            </div>
            <h3>Nothing in flight</h3>
            <p>Add a key, then describe a job in one sentence.</p>
            <div className="chips">
              <span className="chip">
                <KeyRound size={13} /> Your API key
              </span>
              <span className="chip">
                <ShieldCheck size={13} /> Human approval
              </span>
              <span className="chip">
                <FilePenLine size={13} /> Sandbox files
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="board">
          <Column title="Waiting" icon={<Hourglass size={14} />} runs={waiting} />
          <Column title="Live" icon={<Activity size={14} />} runs={running} />
          <Column title="Closed" icon={<CheckCircle2 size={14} />} runs={closed} />
        </div>
      )}
    </Shell>
  );
}
