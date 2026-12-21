# pkgweight

What your dependencies actually cost: disk size and transitive package count per dependency.

Run it in any project that already has `node_modules` installed:

```bash
npx pkgweight
npx pkgweight -d -n 10   # include devDependencies, show top 10
npx pkgweight --json     # machine-readable output
```

## Output

```text
PACKAGE      VERSION  IMPACT                    SIZE       DEPS
──────────────────────────────────────────────────────────────
commander    12.1.4   ████████████████████████  192.3 KB   1 pkg
picocolors   1.1.1    ███░░░░░░░░░░░░░░░░░░░░░   18.4 KB   1 pkg

2 direct deps · 210.7 KB (shared deps counted per parent)
```

`IMPACT` is a 24-character bar scaled to the largest dependency: green for small, yellow for medium, red for the heaviest. `DEPS` counts a dependency plus everything it pulls in transitively.

## Usage

```
Usage: pkgweight [options] [dir]

What your dependencies actually cost

Arguments:
  dir                      project root (default: ".")

Options:
  -d, --dev                include devDependencies
  -n, --top <n>            rows to show (default: "20")
  --json                   JSON output
  -V, --version            output the version number
  -h, --help               display help for command
```

`--top` must be a positive integer.

## Roadmap

- [ ] Install-time estimate
- [ ] Interactive tree (ink)
- [ ] Lighter-alternative suggestions
- [ ] `--budget 5MB` for CI

## License

MIT
