---
name: zustand-x
description: Type-safe Zustand state management with auto-generated hooks, selectors, and actions (zustand-x v6). Use when creating or editing Zustand stores, selectors/actions, store hooks (useStoreValue, useStoreState, useTracked, useTrackedStore, useStoreSelect), middleware (devtools, persist, immer, mutative), vanilla/non-React store access, or migrating from plain Zustand or zustand-x v5.
---

# Zustand X

Verified against installed `zustand-x@6.2.1` (peer `zustand@>=5.0.2`). Check `node_modules/zustand-x/dist/index.d.ts` before using an API not listed here.

## Project Conventions

- New stores: zustand-x `createStore` → `.extendSelectors` → `.extendActions`, in `src/stores/` (reference: `src/stores/theme.ts`).
- Components read with standalone hooks (`useStoreValue`); writes go through actions called from event handlers (`store.actions.toggleTheme()`), never from `useEffect`.
- Export action handles for non-component callers: `export const setTheme = themeStore.actions.setTheme`.
- Validate external/persisted input with Arktype (theme store rejects bad rehydrated values in `onRehydrateStorage`).
- `src/lib/tasks-store.ts` is plain zustand (`create` + module-level `setState` actions + `useShallow` selectors). When editing it, keep its style; don't mix zustand-x APIs into a plain zustand store.

## Quick Start

```tsx
import { createStore, useStoreValue } from 'zustand-x'

export const repoStore = createStore({ name: 'ZustandX', stars: 0 }, { name: 'repo' })

function RepoInfo() {
  const stars = useStoreValue(repoStore, 'stars')
  return <Button onClick={() => repoStore.set('stars', (s) => s + 1)}>{stars} stars</Button>
}
```

`options.name` is required (also the default devtools/persist key).

## Core Patterns

### Store Creation with Middleware

```tsx
const userStore = createStore(
  { name: 'Alice', loggedIn: false },
  {
    name: 'user',
    devtools: true, // Redux DevTools
    persist: true, // localStorage, key = name
    mutative: true, // draft-style `set('state', ...)`; or `immer: true`
  },
)
```

Each middleware option is `boolean | { enabled?: boolean, ...zustandOptions }`. `persist` accepts zustand `PersistOptions` (`partialize`, `version`, `migrate`, `onRehydrateStorage`, `storage`).

### Reading State

```ts
// Get single value
store.get('name') // => 'Alice'

// Get entire state
store.get('state')

// Call selector with arguments
store.get('someSelector', 1, 2)
```

### Writing State

```ts
// Set single value
store.set('name', 'Bob')

// Updater (only applied when the previous value is non-null and not a function)
store.set('count', (c) => c + 1)

// Call action (same as store.actions.someAction(10))
store.set('someAction', 10)

// Draft update: requires mutative/immer enabled
store.set('state', (draft) => {
  draft.name = 'Bob'
  draft.loggedIn = true
  return draft
})

// Without mutative/immer: return a new object (mutating + returning the same object is a silent no-op)
store.set('state', (s) => ({ ...s, name: 'Bob' }))
```

### Subscribing to Changes

```ts
// Subscribe to field
const unsubscribe = store.subscribe('name', (name, previousName) => {
  console.log('Name changed from', previousName, 'to', name)
})

// Subscribe to state
const unsubscribe = store.subscribe('state', (state) => {
  console.log('State changed:', state)
})

// Fire immediately on subscribe
const unsubscribe = store.subscribe(
  'name',
  (name) => name.length,
  (length) => console.log('Name length:', length),
  { fireImmediately: true },
)
```

## React Hooks

Use the standalone hooks (v6 added them for React Compiler compatibility). `store.useValue`/`store.useState`/`store.useTracked`/`store.useTrackedStore` methods still exist but are not the convention.

### `useStoreValue(store, key, ...args)`

Subscribe to a single value or selector:

```tsx
const name = useStoreValue(store, 'name')

// Selector with arguments
const greeting = useStoreValue(store, 'greeting', 'Hello')

// Custom equality (last arg) for arrays/objects
const items = useStoreValue(
  store,
  'items',
  (a, b) => a.length === b.length && a.every((item, i) => item.id === b[i].id),
)
```

Selectors are recomputed on every store change; one returning a new array/object re-renders on every change unless you pass an equality fn (e.g. `shallow` from `zustand/shallow`).

### `useStoreState(store, key, [equalityFn])`

`[value, setValue]` like `useState`. Setter is typed `(value) => void` (no updater fn; use `store.set(key, fn)` for that). Good for controlled inputs:

```tsx
function UserForm() {
  const [name, setName] = useStoreState(store, 'name')
  return <Input value={name} onChange={(e) => setName(e.target.value)} />
}
```

### `useTracked(store, key)`

Proxy-tracked (react-tracked) subscription to one field; re-renders only when accessed nested properties change:

```tsx
function UserEmail() {
  const user = useTracked(store, 'user') // re-renders only when user.email changes
  return <div>{user.email}</div>
}
```

### `useTrackedStore(store)`

Tracked proxy of the whole state; re-renders only when fields read during render change.

```tsx
function UserProfile() {
  const state = useTrackedStore(store)
  return (
    <div>
      <h1>{state.user.name}</h1>
      {state.isAdmin ? <AdminPanel /> : null}
    </div>
  )
}
```

Tracking only sees reads during render; reads inside handlers/effects aren't tracked (use `store.get` there).

### `useStoreSelect(store, selector, [equalityFn])`

Raw zustand selector over full state, for ad-hoc derivations not worth a named selector:

```tsx
const openCount = useStoreSelect(store, (s) => s.tasks.filter((t) => !t.done).length)
```

## Extending Stores

### Adding Selectors

Derive computed values (plain functions, not memoized; keep cheap). Later builders can `get` earlier selectors:

```tsx
const store = createStore({ firstName: 'Jane', lastName: 'Doe' }, { name: 'person' })

const extendedStore = store
  .extendSelectors(({ get }) => ({
    fullName: () => get('firstName') + ' ' + get('lastName'),
  }))
  .extendSelectors(({ get }) => ({
    fancyTitle: (prefix: string) => prefix + get('fullName').toUpperCase(),
  }))

// Usage
extendedStore.get('fullName') // => 'Jane Doe'
extendedStore.get('fancyTitle', 'Hello ') // => 'Hello JANE DOE'

// In components
function Title() {
  const fancyTitle = useStoreValue(extendedStore, 'fancyTitle', 'Welcome ')
  return <h1>{fancyTitle}</h1>
}
```

### Adding Actions

The builder gets `{ get, set, actions, selectors, store, name }`; `actions` includes previously added actions (call or override them).

```tsx
const storeWithActions = store
  .extendActions(({ set }) => ({
    updateName: (newName: string) => set('name', newName),
  }))
  .extendActions(({ get, actions }) => ({
    shout: () => actions.updateName(get('name').toUpperCase()),
  }))

storeWithActions.actions.updateName('Julia') // project style
storeWithActions.set('shout') // equivalent dispatch form
```

## Outside React

Every `createStore` result works without hooks:

```ts
themeStore.get('resolvedTheme')
themeStore.actions.toggleTheme()
const unsubscribe = themeStore.subscribe('theme', (theme, prev) => {})

// Underlying zustand store
themeStore.store.getState()
themeStore.store.setState({ theme: 'dark' })
```

No React at all (workers, Node scripts): `createVanillaStore` from `zustand-x/vanilla` (6.2.0+). Same `get`/`set`/`subscribe`/`actions`/`extendSelectors`/`extendActions`, no hooks.

```ts
import { createVanillaStore } from 'zustand-x/vanilla'

const counter = createVanillaStore({ count: 0 }, { name: 'counter' })
  .extendSelectors(({ get }) => ({ doubled: () => get('count') * 2 }))
  .extendActions(({ set }) => ({ increment: () => set('count', (c) => c + 1) }))

counter.actions.increment()
counter.get('doubled') // 2
```

Tests: drive via `store.actions.x()`, assert via `store.get(...)`; reset in `beforeEach` with `store.set('state', initialState)` (plain-zustand equivalent: `useTasksStore.setState` in `src/lib/tasks-store.test.ts`). Persisted stores: stub storage before importing the module (`src/stores/theme.test.ts`).

## Migrating from v5 (v6 breaking changes)

Object namespaces became key-first functions:

| v5                                              | v6                                                    |
| ----------------------------------------------- | ----------------------------------------------------- |
| `store.use.name()`                              | `useStoreValue(store, 'name')`                        |
| `store.use.sel(1, 2, eq)`                       | `useStoreValue(store, 'sel', 1, 2, eq)`               |
| `store.useTracked.name()`                       | `useTracked(store, 'name')`                           |
| `store.get.name()` / `store.get.state()`        | `store.get('name')` / `store.get('state')`            |
| `store.set.name(v)` / `store.set.action(1)`     | `store.set('name', v)` / `store.set('action', 1)`     |
| `extendSelectors((set, get, api) => ...)`       | `extendSelectors(({ get }) => ...)`                   |
| `extendActions((set, get, api) => ...)`         | `extendActions(({ get, set, actions }) => ...)`       |
| `mapValuesKey('use', rootStore)`                | removed; call hooks per store                         |

Later 6.x additions: `useStoreSelect` (6.0.3), `store.subscribe` (6.1.0), `set(key, updaterFn)` (6.1.2), `zustand-x/vanilla` (6.2.0).

## From Plain Zustand

| Plain zustand                              | zustand-x                                  |
| ------------------------------------------ | ------------------------------------------ |
| `useStore((s) => s.name)`                  | `useStoreValue(store, 'name')`             |
| `useStore.getState().name`                 | `store.get('name')`                        |
| `useStore.setState({ name })`              | `store.set('name', name)`                  |
| actions inside the creator                 | `.extendActions(({ set }) => ...)`         |
| derived fields kept in state               | `.extendSelectors(({ get }) => ...)`       |
