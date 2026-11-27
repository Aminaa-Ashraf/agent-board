"use client";

import { useActionState } from "react";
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
      <label className="field" style={{ margin: 0 }}>
        Job
        <textarea
          name="goal"
          required
          placeholder="Rename notes.txt to shop-key.txt"
          disabled={locked || pending}
        />
      </label>
      <div style={{ display: "grid", alignContent: "end", gap: 8 }}>
        {state?.error ? <p className="fault">{state.error}</p> : null}
        {locked ? (
          <a className="btn" href="/settings" style={{ display: "grid", placeItems: "center", textDecoration: "none" }}>
            Add API key
          </a>
        ) : (
          <button className="btn" type="submit" disabled={pending}>
            {pending ? "Starting…" : "Run"}
          </button>
        )}
      </div>
    </form>
  );
}
