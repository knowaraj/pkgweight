# pkgweight

[![npm version](https://img.shields.io/npm/v/pkgweight)](https://www.npmjs.com/package/pkgweight)
[![npm downloads](https://img.shields.io/npm/dm/pkgweight)](https://www.npmjs.com/package/pkgweight)
[![npm total downloads](https://img.shields.io/npm/dt/pkgweight)](https://www.npmjs.com/package/pkgweight)
[![npm unpacked size](https://img.shields.io/npm/unpacked-size/pkgweight)](https://www.npmjs.com/package/pkgweight)
[![node](https://img.shields.io/node/v/pkgweight)](https://nodejs.org)
[![license](https://img.shields.io/npm/l/pkgweight)](./LICENSE)

**What do your dependencies actually cost?**  
Instant, local-first disk size and transitive package count per dependency — right in your terminal.

```bash
npx pkgweight
```

No accounts, no network requests, no config files. Point `pkgweight` at any Node.js project with `node_modules` installed to immediately see which dependencies are heaviest on disk and how many transitive packages each one pulls in.

---

## Why `pkgweight`?

Every JavaScript/TypeScript project hits the same questions:

- **"Why is `node_modules` so huge?"** — See exact on-disk size per direct dependency instead of guessing.
- **"Which package is pulling in dozens of transitive deps?"** — Spot dependency trees with high package counts alongside their byte footprint.
- **"Are `devDependencies` bloating CI installs?"** — Include dev dependencies with `-d` to audit build and test tooling too.
- **"Can I pipe this into scripts or CI checks?"** — Export structured metrics with `--json`.

---

## Example Output

```text
PACKAGE      VERSION  IMPACT                        SIZE     DEPS
─────────────────────────────────────────────────────────────────
tsup         8.5.1    ████████████████████████   33.7 MB  48 pkgs
typescript   5.9.3    ████████████████░░░░░░░░   22.5 MB    1 pkg
tsx          4.23.16  ████████████████░░░░░░░░   22.3 MB   3 pkgs
@types/node  22.20.8  ██░░░░░░░░░░░░░░░░░░░░░░    2.4 MB   2 pkgs
commander    12.1.0   █░░░░░░░░░░░░░░░░░░░░░░░  182.0 KB    1 pkg

6 direct deps · 81.1 MB (shared deps counted per parent)
```

### Reading the Table

| Column | Meaning |
| --- | --- |
| **PACKAGE** | Direct dependency name from `package.json` |
| **VERSION** | Installed version resolved from `node_modules` |
| **IMPACT** | 24-character bar scaled relative to the heaviest dependency in the view |
| **SIZE** | Total disk size of the package plus its transitive dependencies |
| **DEPS** | Number of packages in that dependency's tree (including itself) |

### Color Coding

- **Green** — Light (`<= 33%` of the heaviest dependency)
- **Yellow** — Moderate (`> 33%` and `<= 66%` of the heaviest dependency)
- **Red** — Heavy (`> 66%` of the heaviest dependency)

---

## Installation & Quick Start

Requires **Node.js >= 18** and an installed `node_modules` directory.

Run without installing:

```bash
npx pkgweight
```

Or install globally:

```bash
npm install -g pkgweight
pkgweight
```

---

## Common Recipes

```bash
# Inspect production dependencies in the current project (top 20)
pkgweight

# Include devDependencies and show the top 10
pkgweight -d -n 10

# Inspect a specific project directory
pkgweight /path/to/project
pkgweight packages/api -d

# Show only the top 5 heaviest dependencies
pkgweight -n 5

# Export structured JSON for scripts, dashboards, or CI checks
pkgweight --json
```

### Scripting with `--json` + `jq`

```bash
# List dependencies larger than 10 MB
pkgweight -d --json | jq '.[] | select(.size > 10485760) | {name, version, size, count}'
```

---

## CLI Reference

```text
Usage: pkgweight [options] [dir]
```

| Argument / Option | Description | Default |
| --- | --- | --- |
| `[dir]` | Path to a project root containing `package.json` and `node_modules` | `.` |
| `-d, --dev` | Include `devDependencies` alongside `dependencies` | `false` |
| `-n, --top <n>` | Maximum number of rows to show (positive integer) | `20` |
| `--json` | Print JSON array instead of the formatted terminal table | `false` |
| `-V, --version` | Output the CLI version | — |
| `-h, --help` | Display help | — |

---

## How It Works

`pkgweight` measures your actual installed `node_modules` on disk without making any registry calls:

1. **Reads `package.json`**: Collects direct `dependencies` (and `devDependencies` when `-d` / `--dev` is passed).
2. **Resolves hoisted & symlinked packages**: Walks up `node_modules` directories using `realpathSync` to find each installed package.
3. **Walks transitive trees**: Traverses `dependencies` and `optionalDependencies` recursively, deduplicating packages within each direct dependency's tree.
4. **Measures disk size**: Sums file sizes in each package directory (skipping nested `node_modules` and caching directory sizes for speed).
5. **Ranks by weight**: Sorts dependencies from largest to smallest total size.

> **Note:** Shared transitive dependencies are counted under each parent that depends on them, so the footer total represents the sum of each direct dependency's full footprint rather than deduplicated `node_modules` disk usage.

---

## JSON Output Schema

When `--json` is passed, `pkgweight` outputs an array of objects:

```json
[
  {
    "name": "commander",
    "version": "12.1.0",
    "size": 186398,
    "count": 1
  }
]
```

| Field | Type | Description |
| --- | --- | --- |
| `name` | `string` | Direct dependency name |
| `version` | `string` | Installed package version |
| `size` | `number` | Total size in bytes (including transitive dependencies) |
| `count` | `number` | Total package count in the dependency's tree (including itself) |

---

## Development

```bash
git clone https://github.com/knowaraj/pkgweight.git
cd pkgweight
npm install

npm run dev -- .        # Run from source with tsx
npm run typecheck       # Type-check with TypeScript
npm run build           # Bundle ESM CLI to dist/cli.js via tsup
```

---

## Roadmap

- [ ] Install-time estimate
- [ ] Interactive tree (ink)
- [ ] Lighter-alternative suggestions
- [ ] `--budget 5MB` for CI

---

## License

[MIT](./LICENSE)
