import { readFileSync } from "node:fs";
import { Command } from "commander";
import pc from "picocolors";
import { scan } from "./scan.js";
import { renderTable } from "./format.js";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

new Command()
  .name("pkgweight")
  .description(pkg.description)
  .version(pkg.version)
  .argument("[dir]", "project root", ".")
  .option("-d, --dev", "include devDependencies")
  .option("-n, --top <n>", "rows to show", "20")
  .option("--json", "JSON output")
  .action((dir: string, o: { dev?: boolean; top: string; json?: boolean }) => {
    try {
      const top = Number(o.top);
      if (!Number.isInteger(top) || top <= 0) {
        throw new Error(`--top must be a positive integer, got "${o.top}"`);
      }
      const stats = scan(dir, { dev: o.dev });
      if (o.json) return void console.log(JSON.stringify(stats, null, 2));
      const total = stats.reduce((a, b) => a + b.size, 0);
      console.log(renderTable(stats.slice(0, top), stats.length, total));
    } catch (e) {
      console.error(pc.red((e as Error).message));
      process.exit(1);
    }
  })
  .parse();
