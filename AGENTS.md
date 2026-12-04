## Non-Negotiable

- Be extremely concise; sacrifice grammar for brevity.
- Refer to agent skills, context7, cli `--help`, and codebase documentation before taking action. Avoid assumptions.
- Verify your work with e.g., `playwright-cli`, vitest browser tests after making changes as often as practical.

## File Structure

- Routes: `src/routes/` — TanStack Router file-based routes
- Components: `src/components/` — UI primitives in `ui/`, layout in `layout/`, demos in `examples/`
- Libraries: `src/lib/` — i18n, router, query client, stores, utilities
- Stores: `src/stores/` — Zustand client state (e.g., theme)
- Hooks: `src/hooks/` — shared React hooks

## Standards

- React 19 & Compiler — Functional components only, no `React.FC`. Named imports for hooks. React Compiler handles memoization — no manual `useMemo`/`useCallback`/`React.memo`. Never derive state in `useEffect`; compute during render.

- Routing — TanStack Router, file-based in `src/routes/`. Use `createFileRoute`, `<Link>`, type-safe params, route loaders.

- Data Fetching — TanStack Query (`useQuery`/`useMutation`). Never fetch in `useEffect`.

- State — Zustand-X stores with strict interfaces. Refer to zustand-x SKILL for patterns. Avoid React context for global state.

- Styling — Tailwind CSS 4, utility classes in JSX. `cn()` for conditional classes, `cva` for variants, Lucide icons.

- Forms — TanStack Form + Arktype validation.

- Imports — Node subpath imports (`#/*` → `./src/*`). Use `#/components/ui/button`, `#/lib/utils`, etc. No tsconfig `paths` or Vite `resolve.alias`. Configured solely in `package.json` `imports` field.

- TypeScript — Strict mode, no `any`/`as unknown`/`@ts-ignore`. Use inference, `??`, `?.`, `.toSorted()`, `.toSpliced()`. Arktype for runtime schemas. No barrel files. Generics for reusable functions.

- Testing — Import from `vite-plus/test`. Use `vitest-browser-react` + browser locators for component tests. `toMatchInlineSnapshot()` for snapshots. Write tests for all new features and bug fixes. Run `vp test` before committing.

- TSDoc — Explain _why_ and _how_, not _what_. Use `@remarks`, `@example`, `@see`. Never restate types. Oxfmt formats JSDoc; write `@example` code unfenced (fences break idempotency).

- Security — No secrets in code. Env vars for sensitive data. Validate user input with Arktype.

## Tools

- Query docs via `context7` MCP before implementing unfamiliar APIs. Library IDs: `/tanstack/router`, `/tanstack/query`, `/tanstack/form`, `/websites/ui_shadcn`, `/arktypeio/arktype`.
- Run `vpx shadcn` (local, catalog-pinned) to add/manage UI components. Config in `components.json` (style: `base-nova`). Uses `#/` subpath import aliases. Keep `src/components/ui` verbatim upstream; update with `vpx shadcn add <name> --overwrite`.
- If a task involves UI changes, you must use `playwright-cli` to validate.
- Vite+ ships agent notes at `node_modules/vite-plus/AGENTS.md` and full docs at `node_modules/vite-plus/docs/guide/`.

## Commands

`vp` is a global CLI wrapping Vite, Rolldown, Vitest, Oxlint, and Oxfmt. Run `vp help` or `vp <command> --help` for usage.

| Command           | Purpose                     |
| ----------------- | --------------------------- |
| `vp dev`          | Start Vite dev server       |
| `vp build`        | Production build            |
| `vp check`        | Format + lint + type-check  |
| `vp check --fix`  | Auto-fix lint/format issues |
| `vp test`         | Vitest (unit + browser)     |
| `vp i <pkg>`      | Install dependencies        |
| `vp run <script>` | Run a package.json script   |
| `vpx <pkg>`       | One-off binary execution    |

- Do NOT install Vitest, Oxlint, Oxfmt, or tsdown directly — Vite+ bundles them.
- Import from `vite-plus` (not `vite`/`vitest`): `import { defineConfig } from 'vite-plus'`, `import { expect, test } from 'vite-plus/test'`.
- Use `vpx` instead of `npx`/`pnpx` for one-off binaries.
- `vp check` handles all formatting, linting, and type-checking; don't run `tsc`.

## Workflow

1. Plan — Clarify intent → query context7 docs → read relevant code → create todos.
2. Implement — Write code → `vp check` → `vp test`.
3. Review — Self-review against standards → fix issues.
4. Ship — Commit (conventional message) → push → `gh pr create` if requested.

<!-- prettier-ignore-start -->
<!-- intent-skills:start -->
# TanStack Intent - before editing files, run the matching guidance command.
tanstackIntent:
  - id: "@tanstack/router-core#router-core"
    run: "vpx @tanstack/intent@latest load @tanstack/router-core#router-core"
    for: "TanStack Router concepts: route trees, file-based routing, matching; entry point to router-core/* sub-skills (navigation, data-loading, search-params, path-params, auth-and-guards, code-splitting, not-found-and-errors, type-safety)"
  - id: "@tanstack/react-router#compositions/router-query"
    run: "vpx @tanstack/intent@latest load @tanstack/react-router#compositions/router-query"
    for: "Combining TanStack Router loaders/context with TanStack Query"
  - id: "@tanstack/devtools#devtools-app-setup"
    run: "vpx @tanstack/intent@latest load @tanstack/devtools#devtools-app-setup"
    for: "TanStack Devtools shell and plugin panels (src/lib/tanstack-devtools.tsx)"
<!-- intent-skills:end -->
<!-- prettier-ignore-end -->
