import { readFileSync, readdirSync, statSync, existsSync, realpathSync } from "node:fs";
import { join, dirname } from "node:path";

export interface DepStat {
  name: string;
  version: string;
  size: number; // bytes, incl. transitive deps
  count: number; // packages, incl. itself
}

const readJson = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const sizeCache = new Map<string, number>();

function dirSize(dir: string): number {
  const hit = sizeCache.get(dir);
  if (hit !== undefined) return hit;
  let total = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "node_modules") total += dirSize(p);
    } else if (e.isFile()) total += statSync(p).size;
  }
  sizeCache.set(dir, total);
  return total;
}

function resolvePkg(name: string, from: string): string | null {
  let dir = from;
  for (;;) {
    const p = join(dir, "node_modules", name);
    if (existsSync(join(p, "package.json"))) return realpathSync(p);
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

function walk(name: string, from: string, acc: Map<string, number>): void {
  const p = resolvePkg(name, from);
  if (!p || acc.has(p)) return;
  acc.set(p, dirSize(p));
  const pkg = readJson(join(p, "package.json"));
  for (const d of Object.keys({ ...pkg.dependencies, ...pkg.optionalDependencies })) walk(d, p, acc);
}

export function scan(root: string, opts: { dev?: boolean } = {}): DepStat[] {
  const pkgPath = join(root, "package.json");
  if (!existsSync(pkgPath)) throw new Error(`No package.json in ${root}`);
  if (!existsSync(join(root, "node_modules"))) throw new Error("No node_modules — run your install first");
  const pkg = readJson(pkgPath);
  const names = Object.keys({ ...pkg.dependencies, ...(opts.dev ? pkg.devDependencies : {}) });
  const out: DepStat[] = [];
  for (const name of names) {
    const acc = new Map<string, number>();
    walk(name, root, acc);
    const p = resolvePkg(name, root);
    if (!p) continue;
    out.push({
      name,
      version: readJson(join(p, "package.json")).version,
      size: [...acc.values()].reduce((a, b) => a + b, 0),
      count: acc.size,
    });
  }
  return out.sort((a, b) => b.size - a.size);
}
