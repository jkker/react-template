---
name: react
description: React 19+ development patterns, Rules of React, and performance optimization. Apply when writing, reviewing, or refactoring React components, hooks, state management, effects, and composition patterns.
---

# React

Modern React development patterns for React 19+. Covers the Rules of React, compiler-friendly patterns, composition, state management, and performance.

## Rules of React

React requires components and hooks to follow specific rules for correctness and optimization.

### Purity

Components and hooks must be pure—idempotent, side-effect free during render, and never mutate inputs.

```tsx
// ❌ Mutates argument
function Item({ item }) {
  item.url = new URL(item.url, base)
  return <Link url={item.url}>{item.title}</Link>
}

// ✅ Creates new value
function Item({ item }) {
  const url = new URL(item.url, base)
  return <Link url={url}>{item.title}</Link>
}
```

**Props, state, and hook return values are immutable.** Never mutate them directly. Always use setters or create copies.

**Local mutation is fine.** Arrays/objects created within render can be mutated before returning JSX.

```tsx
function FriendList({ friends }) {
  const items = [] // ✅ Local, can mutate
  for (const friend of friends) {
    items.push(<Friend key={friend.id} friend={friend} />)
  }
  return <section>{items}</section>
}
```

### Rules of Hooks

Call hooks only at the top level of components/custom hooks—never in loops, conditions, nested functions, or try/catch. Exception: `use()` may be called conditionally (still not in try/catch).

```tsx
// ❌ Bad: inside condition
function Bad({ cond }) {
  if (cond) {
    const theme = useContext(ThemeContext)
  }
}

// ❌ Bad: after early return
function Bad({ cond }) {
  if (cond) return null
  const [state, setState] = useState(0)
}

// ✅ Good: top level
function Good({ cond }) {
  const theme = use(ThemeContext)
  const [state, setState] = useState(0)
  if (cond) return null
  return <div>{state}</div>
}
```

### No Component Definitions Inside Components

A component defined in render is a new type every render → full remount (lost state/focus, effects re-run). Define at module level, pass props.

```tsx
// ❌ Remounts every render
function Profile({ user }) {
  const Avatar = () => <img src={user.avatarUrl} alt="" />
  return <Avatar />
}

// ✅ Module level + props
function Avatar({ src }: { src: string }) {
  return <img src={src} alt="" />
}
function Profile({ user }) {
  return <Avatar src={user.avatarUrl} />
}
```

## React Compiler

React Compiler (`react({ compiler: true })` in `vite.config.ts`) memoizes at build time. **Do not use `useMemo`, `useCallback`, or `React.memo` manually** unless you need explicit control over memoization (e.g., effect dependencies).

Oxlint enforces Rules of React + compiler rules natively (`react/rules-of-hooks`, `react/hooks`, `react/exhaustive-effect-dependencies`, `react/no-deriving-state-in-effects`, `react/memo-dependencies`, …, see `lint.rules` in `vite.config.ts`). No `eslint-plugin-react-hooks`; run `vp check`.

```tsx
// ❌ Manual memoization (unnecessary with compiler)
const ExpensiveComponent = memo(function ExpensiveComponent({ data, onClick }) {
  const processedData = useMemo(() => expensiveProcessing(data), [data])
  const handleClick = useCallback((item) => onClick(item.id), [onClick])
  return (
    <div>
      {processedData.map((item) => (
        <Item key={item.id} onClick={() => handleClick(item)} />
      ))}
    </div>
  )
})

// ✅ Plain code (compiler optimizes automatically)
function ExpensiveComponent({ data, onClick }) {
  const processedData = expensiveProcessing(data)
  const handleClick = (item) => onClick(item.id)
  return (
    <div>
      {processedData.map((item) => (
        <Item key={item.id} onClick={() => handleClick(item)} />
      ))}
    </div>
  )
}
```

## React 19 APIs

### `use` Hook

Prefer `use(Context)` over `useContext` (not deprecated, but `use` can be called conditionally/after early returns). `use(promise)` needs a cached promise (never created in render); for server data use TanStack Query (`useSuspenseQuery`).

```tsx
function Heading({ children }) {
  if (!children) return null
  const theme = use(ThemeContext) // ✅ after early return; useContext can't
  return <h1 className={theme}>{children}</h1>
}
```

### Refs as Props

`ref` is now a regular prop—no `forwardRef` wrapper needed (`forwardRef` slated for deprecation).

```tsx
// ❌ Legacy
const Input = forwardRef<HTMLInputElement, Props>((props, ref) => {
  return <input ref={ref} {...props} />
})

// ✅ React 19+
function Input({ ref, ...props }: Props & { ref?: Ref<HTMLInputElement> }) {
  return <input ref={ref} {...props} />
}
```

### `useEffectEvent`

Stable in 19.2+. Reads latest props/state inside an effect without making them dependencies. Its return value has **no stable identity**: never list it in deps, never pass it to other components/hooks; call only from effects.

```tsx
function ChatRoom({ roomId, onConnected }: { roomId: string; onConnected: () => void }) {
  const handleConnected = useEffectEvent(onConnected)
  useEffect(() => {
    const conn = createConnection(roomId)
    conn.on('connected', handleConnected)
    conn.connect()
    return () => conn.disconnect()
  }, [roomId]) // ✅ not [roomId, handleConnected]
}
```

### `<Activity>`

Stable in 19.2+. Hide/show expensive subtrees while preserving state and DOM. Hidden: `display: none`, effects cleaned up, updates deferred.

```tsx
import { Activity } from 'react'

<Activity mode={isOpen ? 'visible' : 'hidden'}>
  <ExpensiveMenu />
</Activity>
```

### `useDeferredValue`

Keep input responsive when it drives expensive renders. Compiler memoizes the derived value; no `useMemo` needed.

```tsx
function Search({ items }: { items: Item[] }) {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const filtered = items.filter((item) => fuzzyMatch(item, deferredQuery))
  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className={cn(query !== deferredQuery && 'opacity-70')}>
        <ResultsList results={filtered} />
      </div>
    </>
  )
}
```

For remote search, pass `deferredQuery` into the `useQuery` key (with `placeholderData: keepPreviousData`).

## You Might Not Need an Effect

Effects synchronize with external systems. Don't use them for transformations, event responses, or state derivation.

### Derive State During Render

```tsx
// ❌ Redundant state + effect
function Form() {
  const [firstName, setFirstName] = useState('First')
  const [lastName, setLastName] = useState('Last')
  const [fullName, setFullName] = useState('')

  useEffect(() => {
    setFullName(firstName + ' ' + lastName)
  }, [firstName, lastName])
}

// ✅ Derive during render
function Form() {
  const [firstName, setFirstName] = useState('First')
  const [lastName, setLastName] = useState('Last')
  const fullName = firstName + ' ' + lastName
}
```

### Event Logic Belongs in Event Handlers

```tsx
// ❌ Event modeled as state + effect
function Form() {
  const [submitted, setSubmitted] = useState(false)
  useEffect(() => {
    if (submitted) post('/api/register')
  }, [submitted])
  return <button onClick={() => setSubmitted(true)}>Submit</button>
}

// ✅ Logic in handler
function Form() {
  async function handleSubmit() {
    await post('/api/register')
    showToast('Registered')
  }
  return <button onClick={handleSubmit}>Submit</button>
}
```

### Reset State with Key

```tsx
// ❌ Effect to reset state on prop change
function Profile({ userId }) {
  const [comment, setComment] = useState('')
  useEffect(() => {
    setComment('')
  }, [userId])
}

// ✅ Key forces remount and state reset
function ProfilePage({ userId }) {
  return <Profile userId={userId} key={userId} />
}
```

## State Patterns

### Lazy State Initialization

```tsx
// ❌ Runs on every render
const [index, setIndex] = useState(buildSearchIndex(items))

// ✅ Runs only once
const [index, setIndex] = useState(() => buildSearchIndex(items))
```

### useRef for Transient Values

Store frequently-changing values that don't need re-renders in refs.

```tsx
// ❌ Re-renders on every mouse move
function Tracker() {
  const [lastX, setLastX] = useState(0)
  useEffect(() => {
    const onMove = (e) => setLastX(e.clientX)
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])
}

// ✅ No re-renders, update DOM directly
function Tracker() {
  const dotRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const onMove = (e) => {
      if (dotRef.current) dotRef.current.style.transform = `translateX(${e.clientX}px)`
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])
  return <div ref={dotRef} />
}
```

### Defer State Reads

Don't subscribe to state only used in callbacks; read it on demand.

```tsx
// ❌ Re-renders on every draft change
const draft = useStoreValue(chatStore, 'draft')
const handleSend = () => send(draft)

// ✅ Read at call time
const handleSend = () => send(chatStore.get('draft'))
```

### Search Params (TanStack Router)

Validate with Arktype in `validateSearch`; read typed values via `Route.useSearch()`. Use `select` to subscribe to only what you render.

```tsx
export const Route = createFileRoute('/chats/$chatId')({
  validateSearch: type({ 'ref?': 'string', page: 'number = 1' }),
  component: Chat,
})

function Chat() {
  const page = Route.useSearch({ select: (s) => s.page })
  // ...
}
```

## Transitions

### startTransition for Non-Urgent Updates

```tsx
import { startTransition } from 'react'

function ScrollTracker() {
  const [scrollY, setScrollY] = useState(0)
  useEffect(() => {
    const handler = () => startTransition(() => setScrollY(window.scrollY))
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])
}
```

### useTransition Instead of Manual Loading Flags

For non-urgent state updates that trigger slow renders (tabs, filters), use `isPending` instead of `useState(false)` loading flags. Not for data fetching: server data → TanStack Query (`isFetching`/`isPending`), mutations → `useMutation`.

```tsx
function Tabs() {
  const [tab, setTab] = useState<'about' | 'posts'>('about')
  const [isPending, startTransition] = useTransition()
  return (
    <>
      <Button onClick={() => startTransition(() => setTab('posts'))}>Posts</Button>
      {isPending ? <Spinner /> : null}
      {tab === 'posts' ? <SlowPosts /> : <About />}
    </>
  )
}
```

## Code Splitting & Suspense

### Lazy Loading

```tsx
import { lazy, Suspense } from 'react'

const MonacoEditor = lazy(() =>
  import('./monaco-editor').then((m) => ({ default: m.MonacoEditor })),
)

function CodePanel({ code }) {
  return (
    <Suspense fallback={<div>Loading editor...</div>}>
      <MonacoEditor value={code} />
    </Suspense>
  )
}
```

## Composition Patterns

### Avoid Boolean Prop Proliferation

Boolean props create exponential complexity. Use composition instead.

```tsx
// ❌ Boolean props (2^n possible states)
<Composer isThread isEditing={false} channelId="abc" showAttachments showFormatting={false} />

// ✅ Explicit variants
<ThreadComposer channelId="abc" />
<EditMessageComposer messageId="xyz" />
```

## App Initialization

```tsx
// ❌ Runs twice in dev, re-runs on remount
useEffect(() => {
  loadFromStorage()
  checkAuthToken()
}, [])

// ✅ Once per app load
let didInit = false
function App() {
  useEffect(() => {
    if (didInit) return
    didInit = true
    loadFromStorage()
    checkAuthToken()
  }, [])
}

// ✅ Or at module level
if (typeof window !== 'undefined') {
  loadFromStorage()
  checkAuthToken()
}
```

## Conditional Rendering

`&&` renders falsy numbers (`0`, `NaN`). Use a ternary unless the left side is a real boolean.

```tsx
// ❌ Renders "0" when count is 0
{count && <Badge>{count}</Badge>}

// ✅ Explicit check
{count > 0 ? <Badge>{count}</Badge> : null}
```

## Import Patterns

- No barrel files (`index.ts` re-exports) in project code; import the source module via `#/` (e.g. `#/components/ui/button`).
- Packages: use named imports from the package entry. `lucide-react` is ESM with `sideEffects: false`; Vite pre-bundles it in dev and Rolldown tree-shakes it in build. No deep icon paths.

```tsx
import { CheckIcon, XIcon } from 'lucide-react' // ✅ project convention
```

## localStorage

Version the key, store only needed fields (never tokens/PII), wrap access in try/catch (throws in private mode/quota), validate on read with Arktype. For stores, prefer zustand-x `persist` (`version` + `migrate`), validating rehydrated values (see `src/stores/theme.ts`).

```ts
import { type } from 'arktype'

const Prefs = type({ theme: "'light' | 'dark'", 'lang?': 'string' })
const KEY = 'prefs:v2'

export function loadPrefs() {
  try {
    const prefs = Prefs(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
    return prefs instanceof type.errors ? null : prefs
  } catch {
    return null
  }
}

export function savePrefs(prefs: typeof Prefs.infer) {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs))
  } catch {
    // quota exceeded / storage disabled: non-critical
  }
}
```

## Event Listeners

### Passive Listeners for Scroll/Touch

Add `{ passive: true }` to enable immediate scrolling without waiting for listener.

```tsx
useEffect(() => {
  const handleWheel = (e: WheelEvent) => console.log(e.deltaY)
  document.addEventListener('wheel', handleWheel, { passive: true })
  return () => document.removeEventListener('wheel', handleWheel)
}, [])
```

Use passive when not calling `preventDefault()`. Don't use when implementing custom gestures.

To avoid re-subscribing when a handler prop changes, wrap it in `useEffectEvent` (see above).

## Long Lists

Apply `content-visibility: auto` to defer off-screen rendering.

```css
.list-item {
  content-visibility: auto;
  contain-intrinsic-size: 0 80px;
}
```

For 1000 items, browser skips layout/paint for ~990 off-screen items.
