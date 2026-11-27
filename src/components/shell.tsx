import type { ReactNode } from "react";
import Link from "next/link";

export function Shell({
  title,
  subtitle,
  keyOn,
  active,
  children,
}: {
  title: string;
  subtitle?: string;
  keyOn: boolean;
  active: "board" | "settings";
  children: ReactNode;
}) {
  return (
    <div className="shell">
      <aside className="side">
        <Link href="/" className="brand">
          <span className="mark" aria-hidden />
          Agent Board
        </Link>
        <nav className="nav">
          <Link href="/" data-active={active === "board"}>
            Runs
          </Link>
          <Link href="/settings" data-active={active === "settings"}>
            API key
          </Link>
        </nav>
        <p className="side-note">
          Agents can read the sandbox. File writes wait for you.
        </p>
      </aside>
      <main className="main">
        <header className="top">
          <div>
            <h1>{title}</h1>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <Link className={`pill ${keyOn ? "on" : ""}`} href="/settings">
            <i />
            {keyOn ? "Key ready" : "Add API key"}
          </Link>
        </header>
        {children}
      </main>
    </div>
  );
}
