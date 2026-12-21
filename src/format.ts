import pc from "picocolors";
import type { DepStat } from "./scan.js";

export const fmtBytes = (n: number): string => {
  const u = ["B", "KB", "MB", "GB"];
  let i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(i ? 1 : 0)} ${u[i]}`;
};

export const bar = (ratio: number, width = 24): string => {
  const full = Math.max(ratio > 0 ? 1 : 0, Math.round(ratio * width));
  return "█".repeat(full) + "░".repeat(width - full);
};

const depsLabel = (count: number): string => `${count} ${count === 1 ? "pkg" : "pkgs"}`;

export function renderTable(rows: DepStat[], totalDeps: number, totalSize: number): string {
  if (rows.length === 0) return "No dependencies found in package.json";

  const gap = "  ";
  const impactWidth = 24;
  const nameWidth = Math.max("PACKAGE".length, ...rows.map((r) => r.name.length));
  const versionWidth = Math.max("VERSION".length, ...rows.map((r) => r.version.length));
  const sizeWidth = Math.max("SIZE".length, ...rows.map((r) => fmtBytes(r.size).length));
  const depsWidth = Math.max("DEPS".length, ...rows.map((r) => depsLabel(r.count).length));
  const tableWidth = nameWidth + versionWidth + impactWidth + sizeWidth + depsWidth + gap.length * 4;

  const header = [
    "PACKAGE".padEnd(nameWidth),
    "VERSION".padEnd(versionWidth),
    "IMPACT".padEnd(impactWidth),
    "SIZE".padStart(sizeWidth),
    "DEPS".padStart(depsWidth),
  ].join(gap);
  const divider = "─".repeat(tableWidth);
  const max = rows[0].size || 1;

  const body = rows.map((r) => {
    const ratio = r.size / max;
    const color = ratio > 0.66 ? pc.red : ratio > 0.33 ? pc.yellow : pc.green;
    return [
      r.name.padEnd(nameWidth),
      pc.dim(r.version.padEnd(versionWidth)),
      color(bar(ratio, impactWidth)),
      fmtBytes(r.size).padStart(sizeWidth),
      pc.dim(depsLabel(r.count).padStart(depsWidth)),
    ].join(gap);
  });

  const footer = pc.dim(
    `\n${totalDeps} direct deps · ${fmtBytes(totalSize)} (shared deps counted per parent)`
  );
  return [pc.bold(header), pc.dim(divider), ...body, footer].join("\n");
}
