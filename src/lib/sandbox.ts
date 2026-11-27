import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "fs";
import { join, relative, resolve, sep } from "path";

export const SANDBOX = join(process.cwd(), "workspace");

function inside(target: string) {
  const root = resolve(SANDBOX);
  const full = resolve(root, target);
  const rel = relative(root, full);
  if (rel.startsWith("..") || rel.includes(`..${sep}`)) {
    throw new Error("Path is outside the sandbox.");
  }
  return full;
}

export function listSandbox(dir = ".") {
  mkdirSync(SANDBOX, { recursive: true });
  const root = inside(dir);
  const walk = (current: string, prefix: string): string[] => {
    const names = readdirSync(current);
    const out: string[] = [];
    for (const name of names) {
      if (name === ".gitkeep") continue;
      const p = join(current, name);
      const rel = prefix ? `${prefix}/${name}` : name;
      if (statSync(p).isDirectory()) out.push(...walk(p, rel));
      else out.push(rel);
    }
    return out;
  };
  return walk(root, dir === "." ? "" : dir);
}

export function readSandbox(file: string) {
  const full = inside(file);
  return readFileSync(full, "utf8");
}

export function writeSandbox(file: string, content: string) {
  const full = inside(file);
  mkdirSync(join(full, ".."), { recursive: true });
  writeFileSync(full, content, "utf8");
}
