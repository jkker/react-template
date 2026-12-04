---
name: dependency-maintenance
description: Dependency maintenance for this Vite+ / pnpm catalog repo. Use when asked to update deps, bump Vite+, fix audit vulnerabilities, migrate a major version, or troubleshoot install failures (release-age, trust-policy, build-script errors).
---

# Dependency Maintenance

Ground truth lives in `package.json` and `pnpm-workspace.yaml`. Read them first. This is a single-package repo; `pnpm-workspace.yaml` exists only for the catalog and pnpm settings.

## Repo rules

- **Catalog only.** Every dependency in `package.json` is `"catalog:"`. Versions live only in `pnpm-workspace.yaml#catalog`. `catalogMode: prefer` and `catalogPrune: true` are set, so removing the last `catalog:` reference deletes the catalog entry on the next install.

  ```yaml
  # pnpm-workspace.yaml
  catalog:
    '@tanstack/react-router': ^1.170.46
  ```

  ```json
  // package.json
  "dependencies": { "@tanstack/react-router": "catalog:" }
  ```

  Add new deps with `vp add [-D] <pkg> --save-catalog`. If an update writes a version into `package.json`, move it back to the catalog.

- **Toolchain is owned by Vite+.** Never bump these individually: `vite-plus`, `vite` (`npm:@voidzero-dev/vite-plus-core@<core>`), and `vitest`. Also keep `@vitest/browser-playwright` and `@vitest/coverage-v8` on the exact version that `vp toolchain vitest` reports. The `vite@*: 'catalog:'` override forces transitive and peer copies onto the Vite+ alias. Vitest is already pinned by Vite+; avoid a redundant blanket override, which can rewrite the catalog specifier in the lockfile. Verify `vp why vitest` resolves a single version. Never install oxlint, oxfmt, tsdown, or standalone vitest. Import from `vite-plus` and `vite-plus/test`.
- **Peer-pinned entries carry a comment in the catalog.** Update the comment whenever you bump either side.
  - `oxc-transform-react` must satisfy the `@vitejs/plugin-react` peer range (6.3.0 requires `>=0.152.0 <0.157.0`). `vite.config.ts` uses `react({ compiler: true })`, which runs React Compiler through it. Check the range with `vp info @vitejs/plugin-react@<v> peerDependencies`.
  - `arktype` must stay `^2` for `@arkenv/core`.
- **Keep families aligned.** These groups must move together: `@tanstack/react-router` + `router-plugin` + `react-router-devtools`; `@tanstack/react-query` + `react-query-devtools`; the `@storybook/*` packages + `storybook`; `@commitlint/*`; `react`, `react-dom`, and `@types/react*`.
- **Subpath imports.** Use `#/*` → `./src/*` (and `#storybook/*`) from `package.json#imports`. Never add tsconfig `paths` or a Vite `resolve.alias`. `components.json` aliases use `#/...`.

## 1. Recon (read-only)

```bash
vp outdated -r                 # --format json for scripting
vp pm audit                    # CI gate: vp pm audit --production --level high
vp toolchain                   # versions bundled with vite-plus
vp why <pkg>                   # who pulls a transitive dep
vp info <pkg>@<v>              # registry metadata: peers, time, dist-tags
```

Classify each finding:

- **Patch/minor:** update and skim the changelog.
- **Major:** follow the migration checklist below.
- **Toolchain:** follow the Vite+ bump flow.
- **Audit:** fix now.

## 2. Update regular deps

```bash
vp update -r                       # within declared ranges (lockfile refresh)
vp update -r --latest <pkg> ...    # named packages across majors; never vite/vitest/vite-plus
```

- Name the packages explicitly. A blanket `--latest` would also touch the toolchain and peer-pinned entries.
- `--latest` will not move a package past an override.
- Afterwards, review the diff with `git diff package.json pnpm-workspace.yaml pnpm-lock.yaml`.

## 3. Bump Vite+

```bash
vp upgrade --check                 # global CLI version available
vp upgrade [<version>]             # update the global vp itself
vp migrate --no-interactive        # re-pins vite-plus, the vite alias and vitest to the global CLI's versions
vp install
vp toolchain vitest                # then set @vitest/browser-playwright + @vitest/coverage-v8 to that exact version
```

- `vp migrate` on an existing Vite+ project upgrades the toolchain only. Use `--full` only to redo hooks, editor, and agent setup.
- Manual fallback: `vp info vite-plus@<v> dependencies` shows the `vite` alias and the `vitest` version. Set the catalog entries to those values, then run `vp install`.
- Read `node_modules/vite-plus/docs/guide/upgrade-project.md`. For Vitest majors, also read `vitest-v5.md` (or its successor).

## 4. Fix audit findings

1. Run `vp why <pkg>` to find the chain. Prefer bumping the direct parent.
2. If no fixed parent exists, add an override in `pnpm-workspace.yaml`, either with `vp pm audit --fix` (review what it writes) or by hand, for example `pkg@<1.2.3: '>=1.2.3'`. Prefer version-range overrides to `parent>pkg`, which does not reach peers.
3. pnpm does not compose overlapping override ranges. Consolidate them, or an older override silently wins.
4. Run `vp install`, then `vp pm audit` and `vp why <pkg>` to confirm the patched version resolved.
5. Drop overrides once upstream ships the fix. `esbuild: '>=0.28.0'` is an example of one to recheck.

## 5. Major-version checklist

1. Read the changelog or migration guide through context7 (e.g. `/tanstack/router`, `/websites/ui_shadcn`, `/arktypeio/arktype`) or the official docs or GitHub release notes. Check for packaged agent skills with `vpx @tanstack/intent@latest list`.
2. Check peer ranges of dependents with `vp info <dependent>@latest peerDependencies`.
3. Bump one family per commit (`chore(deps): ...`).
4. Run `vp install`, `vp check`, `vp test`, `vp build`, and `vpx knip`.
5. Validate with `vp install --frozen-lockfile` in a clean checkout (same installer as setup-vp), then `vp build`, `vp check`, `vp test run --coverage`. Coverage is the only step that exercises `@vitest/coverage-v8` against the bundled vitest.
6. For UI-affecting bumps (base-ui, shadcn, tailwind), check the UI with `playwright-cli`. Refresh vendored UI with `vpx shadcn add <name> --overwrite`.

## Install gotchas

- **`minimumReleaseAge: 2880` (2 days).** Supply-chain guard against freshly compromised publishes. A fresh release, even a security fix, won't install until it is about 2 days old. `vp outdated` can show a "latest" you can't have yet. Prefer waiting; use `minimumReleaseAgeExclude` only for an urgent, reviewed fix.
- **`trustPolicy: no-downgrade`.** Install fails if a version has weaker provenance or signatures than earlier releases. Check whether the downgrade is legitimate (e.g. a maintenance branch published without provenance). If it is, add the exact `pkg@version` to `trustPolicyExclude` with a one-line comment. `trustPolicyIgnoreAfter: 43200` (30 days) skips the check for versions older than that.
- **`strictDepBuilds: true` + `allowBuilds`.** A new dependency with install scripts fails the install. Review the script, then add `pkg: true` (or `false` to skip it) under `allowBuilds`. `vp pm approve-builds` helps.
- `postinstall` runs `vp config && playwright install chromium`, so bumping `playwright` downloads a new browser.
- `devEngines`: Node `^26` (onFail error) and pnpm `^12`. `packageManager` pins the exact pnpm version.
- After cherry-picking across branches, rerun `vp install` and `pnpm install --frozen-lockfile`. A clean merge does not guarantee the lockfile matches.
