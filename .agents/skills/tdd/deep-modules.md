# Deep Modules

From "A Philosophy of Software Design": a lot of behavior behind a small interface, placed at a clean seam, testable through that interface.

## Vocabulary

Use these terms consistently: don't substitute "component", "service", "API" or "boundary".

- **Module**: anything with an interface and an implementation (function, hook, component, store, package).
- **Interface**: everything a caller must know to use the module: the type signature plus invariants, ordering constraints, error modes, required configuration, performance characteristics.
- **Depth**: leverage at the interface, i.e. how much behavior a caller (or test) exercises per unit of interface learned. **Deep** = large behavior, small interface; **shallow** = interface nearly as complex as the implementation.
- **Seam**: the location where a module's interface lives; where you can alter behavior without editing in that place.
- **Adapter**: a concrete thing satisfying an interface at a seam (e.g. real HTTP client vs in-memory fake).
- **Leverage** (for callers) and **locality** (for maintainers: change, bugs and verification concentrate in one place) are what depth buys.

## Deep vs shallow

**Deep module** = small interface + lots of implementation

```
┌─────────────────────┐
│   Small Interface   │  ← Few methods, simple params
├─────────────────────┤
│                     │
│  Deep Implementation│  ← Complex logic hidden
│                     │
└─────────────────────┘
```

**Shallow module** = large interface + little implementation (avoid)

```
┌─────────────────────────────────┐
│       Large Interface           │  ← Many methods, complex params
├─────────────────────────────────┤
│  Thin Implementation            │  ← Just passes through
└─────────────────────────────────┘
```

When designing interfaces, ask:

- Can I reduce the number of methods?
- Can I simplify the parameters?
- Can I hide more complexity inside?

## Principles

- **Depth is a property of the interface, not the implementation.** A deep module can be built from small internal parts; they just aren't part of the interface.
- **The deletion test.** Imagine deleting the module. If complexity vanishes, it was a pass-through. If it reappears across N callers, it earns its keep.
- **The interface is the test surface.** Callers and tests cross the same seam. If you want to test _past_ the interface, the module is probably the wrong shape.
- **One adapter means a hypothetical seam; two adapters means a real one.** Don't introduce a seam unless something actually varies across it (typically production + test).
- **Replace, don't layer.** When shallow modules are merged into a deep one, write tests at the new interface and delete the old unit tests on the shallow parts.
