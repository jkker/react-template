---
name: tanstack-intent
description: Discover, load, and map agent skills shipped inside npm packages with TanStack Intent. Use when loading a package skill (e.g. TanStack Router, ArkType), refreshing the AGENTS.md intent-skills block after dependency updates, or managing intent.skills / intent.exclude.
---

# TanStack Intent

Intent finds `skills/**/SKILL.md` shipped inside installed packages and loads them by a portable id `<package>#<skill>` (sub-skills: `<package>#<skill>/<sub>`). Ids survive version bumps; `node_modules/.pnpm/...` paths do not.

`@tanstack/intent` is NOT a dependency here. Always run `vpx @tanstack/intent@latest <cmd>` — never `npx`, and never the `pnpm exec intent ...` commands Intent prints (they fail without a local install).

## Commands (verified)

| Command | Purpose | Writes |
| --- | --- | --- |
| `list` / `list --json` | Skills discovered from installed deps (incl. transitive) | — |
| `list --show-hidden` | Also show sources not permitted by `intent.skills` | — |
| `load <id>` | Print the skill's SKILL.md (read it before editing) | — |
| `load <id> --path` | Print resolved path only (`--json` for metadata) | — |
| `install --map --dry-run` | Preview a `tanstackIntent` id/run/for mapping block | — |
| `install --map` | Write the mapping block into AGENTS.md | AGENTS.md block |
| `install` | First run: interactive permission picker, then lightweight guidance block | package.json `intent.skills` + AGENTS.md |
| `install --review` | Interactive permission review | package.json + AGENTS.md |
| `exclude [list\|add\|remove] <pattern>` | Manage `package.json#intent.exclude` | package.json |
| `hooks install [--scope project\|user] [--agents copilot,claude,codex\|all]` | Agent hooks that enforce skill loading | agent config |
| `meta [name]` | Maintainer meta-skills (generate-skill, tree-generator, …) | — |
| `stale`, `maintainer <setup\|add\|status\|sync\|review\|check>` | Library-author tooling for this package's own `skills/`; not for consuming deps | various |

Check flags with `vpx @tanstack/intent@latest <cmd> --help` (e.g. `load` has no `--no-notices`).

Agent gotchas:

- `install` without `--map` and `install --review` need a TTY; from an agent they hang on a picker. Use `install --map --dry-run`.
- `vpx` can hang in a synchronous agent terminal; run it in a persistent/async terminal and redirect output to `./tmp/` files.

## Permissions (`package.json#intent`)

```json
{
  "intent": {
    "skills": ["@tanstack/router-core", "@tanstack/react-router", "arktype"],
    "exclude": ["@tanstack/router-core#router-core/ssr"]
  }
}
```

- `skills` is an allowlist: `pkg`, `pkg#skill`, `@scope/*`, `workspace:pkg`, or `"*"`. Transitive packages may be listed.
- Not set in this repo yet → every discovered source is surfaced (41 skills incl. redux, dotenv, devframe) with a deprecation notice; a future Intent version will require it. Adding it edits package.json — ask first.
- `exclude` applies after the allowlist; wildcards allowed per segment.

## Refreshing the AGENTS.md mapping block

The block lives between `<!-- intent-skills:start -->` / `<!-- intent-skills:end -->`; Intent rewrites only that region. Format (`--map`):

```yaml
# TanStack Intent - before editing files, run the matching guidance command.
tanstackIntent:
  - id: "@tanstack/router-plugin#router-plugin"
    run: "vpx @tanstack/intent@latest load @tanstack/router-plugin#router-plugin"
    for: "Configuring the TanStack Router Vite plugin"
```

Steps after a dependency update:

1. `vpx @tanstack/intent@latest list` — note new, renamed, or removed ids.
2. `vpx @tanstack/intent@latest install --map --dry-run > tmp/intent-map.txt` — reference output.
3. Hand-edit the block in AGENTS.md: keep only skills for libraries this repo actually uses, rewrite `run:` to `vpx @tanstack/intent@latest load <id>`, shorten `for:` to a task-routing phrase. Keep it short; agents read it on every task.
   - Skip skills pnpm already links: top-level `skills/<name>` of direct deps approved in `pnpm-workspace.yaml#permissions` appear as `.agents/skills/pnpm-*`. The block only needs transitive deps (e.g. `@tanstack/router-core`) and nested skills (e.g. `compositions/router-query`).
4. Keep the `<!-- prettier-ignore-start/end -->` wrappers OUTSIDE the markers. Without them the `vp fmt` pre-commit hook mangles the unfenced YAML (H1 heading, de-indented list).
5. Verify each id resolves: `vpx @tanstack/intent@latest load <id> --path`, then `ls` the printed path.
6. `vp fmt --check AGENTS.md`.

If an `intent.skills` allowlist exists, `install --map` (no `--dry-run`) emits only permitted skills and is safe to run. Afterwards, replace the `pnpm exec intent` runner with `vpx @tanstack/intent@latest` and confirm the prettier-ignore wrappers are still there.

Vite+ does not ship an Intent skill. Its agent notes are `node_modules/vite-plus/AGENTS.md`, and its docs are in `node_modules/vite-plus/docs/guide/`.
