# iPod Classic — Slint + C++

> A prime example of the Slint + C++ stack: one modern monorepo, web-first reference, transpiler-controlled native output.

Rebuild of the iPod Classic as a **digital garden** — every key character managed, every line essential, easy to contribute to.

---

## The idea

**Web app is the source of truth.** A fully working, interactive, 1:1 reference runs in the browser. A TypeScript **transpiler** reads the shared declarative manifest and emits [Slint](https://slint.dev) UI + C++ state. The native app is the compiled output — never hand-edited.

```
  manifest.ts ──────► web renderer     (interactive reference)
       │
       └── transpiler ──► .slint  +  .hpp  ──► native Slint/C++ app
```

Edit the manifest once. Both targets follow. That's the controlled transformation.

---

## What's real

| Piece | Status |
|---|---|
| Click wheel (drag rotation, center, menu, play/pause, prev/next) | ✅ interactive |
| Menu → Music submenu navigation | ✅ |
| Now Playing with progress bar + time | ✅ |
| Playback tick + battery drain | ✅ |
| Status bar, battery icon | ✅ |
| Keyboard + pointer input | ✅ |
| Transpiler → `.slint` + `.hpp` | ✅ verified |
| Live side panel showing emitted code | ✅ |
| Native CMake + Slint FetchContent | ✅ scaffold |

---

## Monorepo layout

```
.
├── apps/web/                  # reference web app (Vite + TS)
├── packages/
│   ├── core/                  # manifest + pure state logic — the single source of truth
│   └── transpiler/            # manifest → .slint + .hpp emitter
├── native/
│   ├── src/main.cpp           # hand-written entry (input wiring)
│   └── generated/             # transpiler output (do not edit)
├── package.json               # pnpm workspace
└── pnpm-workspace.yaml
```

---

## Run it

```bash
pnpm install
pnpm dev              # web reference on :4001
pnpm transpile        # regenerate native/generated/*
cd native && pnpm build  # compile Slint/C++ app
```

---

## Stack

- **Slint** — declarative native UI, compiled, no runtime bloat
- **C++20** — `constexpr` data arrays, pure reducer, no hidden state
- **TypeScript (strict)** — manifest + transpiler + web renderer
- **pnpm workspaces** — one install, one graph
- **Vite** — dev server + build for the reference app
- **CMake + Ninja** — native build, Slint via FetchContent

---

## Contributing

The manifest is the contract. To add a feature:

1. Edit `packages/core/src/manifest.ts` (data) or `state.ts` (logic)
2. `pnpm transpile` — regenerates native output
3. `pnpm dev` — verify the reference
4. Both web and native reflect the change

No feature lives in two places. The transpiler is the bridge.
