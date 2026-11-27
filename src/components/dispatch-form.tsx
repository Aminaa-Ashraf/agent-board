"use client";

import { useActionState } from "react";
import { KeyRound, Play, Terminal } from "lucide-react";
import { dispatchRun } from "@/app/actions";

export function DispatchForm({ locked }: { locked: boolean }) {
  const [state, action, pending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) => {
      return dispatchRun(formData);
    },
    null,
  );

  return (
    <form action={action} className="composer">
      <div className="lead">
        <Terminal size={18} />
      </div>
      <label className="field" style={{ margin: 0 }}>
        New job
        <textarea
          name="goal"
          required
          placeholder="Rename notes.txt to shop-key.txt"
          disabled={locked || pending}
        />
        {state?.error ? <p className="fault">{state.error}</p> : null}
      </label>
      {locked ? (
        <a className="btn" href="/settings">
          <KeyRound size={16} />
          Add API key
        </a>
      ) : (
        <button className="btn" type="submit" disabled={pending}>
          <Play size={16} fill="currentColor" />
          {pending ? "Starting…" : "Run"}
        </button>
      )}
    </form>
  );
}
