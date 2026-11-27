import type { ReactNode } from "react";
import Link from "next/link";
import { Bot, KeyRound, LayoutGrid, ShieldCheck } from "lucide-react";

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
          <span className="mark">
            <Bot size={16} strokeWidth={2.2} />
          </span>
          Agent Board
        </Link>
        <nav className="nav">
          <Link href="/" data-active={active === "board"}>
            <LayoutGrid size={16} />
            Runs
          </Link>
          <Link href="/settings" data-active={active === "settings"}>
            <KeyRound size={16} />
            API key
          </Link>
        </nav>
        <div className="side-foot">
          <ShieldCheck size={16} />
          File writes pause until you approve them. Sandbox only.
        </div>
      </aside>
      <main className="main">
        <header className="top">
          <div>
            <h1>{title}</h1>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <Link className={`pill ${keyOn ? "on" : ""}`} href="/settings">
            <KeyRound size={14} />
            {keyOn ? "Key ready" : "Add API key"}
          </Link>
        </header>
        {children}
      </main>
    </div>
  );
}
