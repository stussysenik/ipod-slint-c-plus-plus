import "./style.css";
import {
  LAYOUT,
  TRACKS,
  createInitialState,
  reducer,
  itemsFor,
  formatTime,
  duration,
} from "@ipod/core";
import type { IpodState } from "@ipod/core";

function render(state: IpodState, prev: IpodState | null) {
  const screen = document.getElementById("screen")!;
  if (!prev || prev.screen !== state.screen || prev.selected !== state.selected ||
      prev.playing !== state.playing || prev.position !== state.position ||
      prev.battery.level !== state.battery.level || prev.editing !== state.editing) {
    screen.innerHTML = renderScreen(state);
  }
  const fill = document.getElementById("np-bar-fill");
  if (fill) {
    const pct = (state.position / duration(state)) * 100;
    fill.style.width = `${pct}%`;
  }
  const cur = document.getElementById("np-cur");
  if (cur) cur.textContent = formatTime(state.position);
}

function renderScreen(state: IpodState): string {
  const items = itemsFor(state);
  const status = `
    <div class="statusbar">
      <span class="play-icon ${state.playing ? "" : "paused"}"></span>
      <span class="title">${state.screen === "now-playing" ? TRACKS[state.trackIndex].title : "iPod"}</span>
      <span class="battery">
        <span class="battery-shell"><span class="battery-fill" style="width:${Math.round(state.battery.level * 100)}%"></span></span>
      </span>
    </div>`;

  if (state.screen === "menu" || state.screen === "music") {
    const visible = items.slice(0, 6);
    const list = visible.map((it, i) => `
      <div class="menu-item ${i === state.selected ? "selected" : ""}">
        <span>${it.label}</span><span class="arrow">▶</span>
      </div>`).join("");
    return status + `<div class="menu">${list}</div>`;
  }

  if (state.screen === "now-playing") {
    const t = TRACKS[state.trackIndex];
    return status + `
      <div class="now-playing">
        <div class="np-title">${t.title}</div>
        <div class="np-artist">${t.artist}</div>
        <div class="np-album">${t.album}</div>
        <div class="np-progress">
          <div class="np-time"><span id="np-cur">${formatTime(state.position)}</span><span>${formatTime(duration(state))}</span></div>
          <div class="np-bar"><div id="np-bar-fill" class="np-bar-fill" style="width:${(state.position / duration(state)) * 100}%"></div></div>
        </div>
        <div class="np-edit-toggle">${state.editing ? "EDITING — wheel changes title" : "center: edit"}</div>
      </div>`;
  }

  if (state.screen === "about") {
    return status + `
      <div class="simple-screen">
        <h3>About</h3>
        <div class="row"><span>Model</span><span>iPod Classic</span></div>
        <div class="row"><span>Capacity</span><span>160 GB</span></div>
        <div class="row"><span>Songs</span><span>${TRACKS.length}</span></div>
        <div class="row"><span>Version</span><span>2.0.1</span></div>
        <div class="row"><span>View</span><span>${state.viewMode.toUpperCase()}</span></div>
      </div>`;
  }

  if (state.screen === "settings") {
    return status + `
      <div class="simple-screen">
        <h3>Settings</h3>
        <div class="row"><span>View Mode</span><span>${state.viewMode.toUpperCase()}</span></div>
        <div class="row"><span>Backlight</span><span>ON</span></div>
        <div class="row"><span>Clicker</span><span>ON</span></div>
        <div class="row"><span>Shuffle</span><span>OFF</span></div>
        <div class="row"><span>Repeat</span><span>OFF</span></div>
      </div>`;
  }

  return status;
}

function buildScaffold(): HTMLElement {
  const app = document.getElementById("app")!;
  app.innerHTML = `
    <div class="stage">
      <div class="ipod">
        <div class="screen-frame"><div class="screen" id="screen"></div></div>
        <div class="wheel" id="wheel">
          <div class="wheel-ring"></div>
          <span class="wheel-label menu">MENU</span>
          <span class="wheel-label prev">«</span>
          <span class="wheel-label next">»</span>
          <span class="wheel-label play">▶❚❚</span>
          <div class="wheel-center" id="wheel-center">select</div>
        </div>
      </div>
      <div class="panel">
        <h2>⟶ transpiler output</h2>
        <div class="tabs">
          <span class="tab active" data-tab="slint">.slint</span>
          <span class="tab" data-tab="cpp">.cpp</span>
          <span class="tab" data-tab="state">state</span>
        </div>
        <pre id="panel-output"></pre>
      </div>
    </div>
    <div class="hint">
      <kbd>↑</kbd><kbd>↓</kbd> wheel · <kbd>Enter</kbd> center · <kbd>M</kbd> menu<br>
      <kbd>Space</kbd> play/pause · <kbd>←</kbd><kbd>→</kbd> prev/next · <kbd>V</kbd> view mode<br>
      or drag the wheel &middot; click ring buttons
    </div>`;
  return app;
}

function attachInput(dispatch: (a: Parameters<typeof reducer>[1]) => void) {
  const wheel = document.getElementById("wheel")!;
  const center = document.getElementById("wheel-center")!;

  let lastAngle = 0;
  let accum = 0;
  const STEP = 40; // degrees per tick

  function pointerToAngle(e: PointerEvent): number {
    const r = wheel.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    return (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
  }

  wheel.addEventListener("pointerdown", (e) => {
    if ((e.target as HTMLElement).id === "wheel-center") return;
    lastAngle = pointerToAngle(e);
    accum = 0;
    wheel.setPointerCapture(e.pointerId);
  });
  wheel.addEventListener("pointermove", (e) => {
    if (e.buttons === 0) return;
    const a = pointerToAngle(e);
    let d = a - lastAngle;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    accum += d;
    lastAngle = a;
    while (accum <= -STEP) { dispatch({ type: "WHEEL", delta: -1 }); accum += STEP; }
    while (accum >= STEP) { dispatch({ type: "WHEEL", delta: 1 }); accum -= STEP; }
  });

  center.addEventListener("click", () => dispatch({ type: "CENTER" }));

  document.addEventListener("keydown", (e) => {
    switch (e.key) {
      case "ArrowUp": dispatch({ type: "WHEEL", delta: -1 }); break;
      case "ArrowDown": dispatch({ type: "WHEEL", delta: 1 }); break;
      case "Enter": dispatch({ type: "CENTER" }); break;
      case "m": case "M": case "Escape": dispatch({ type: "MENU" }); break;
      case " ": e.preventDefault(); dispatch({ type: "PLAY_PAUSE" }); break;
      case "ArrowLeft": dispatch({ type: "PREV" }); break;
      case "ArrowRight": dispatch({ type: "NEXT" }); break;
      case "v": case "V": dispatch({ type: "VIEW_MODE" }); break;
    }
  });
}

function main() {
  buildScaffold();
  let state = createInitialState();
  let prev: IpodState | null = null;

  const panelOutput = document.getElementById("panel-output")!;
  let activeTab = "slint";
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeTab = (tab as HTMLElement).dataset.tab!;
      refreshPanel(state);
    });
  });

  function refreshPanel(s: IpodState) {
    if (activeTab === "slint") panelOutput.textContent = emitSlint(s);
    else if (activeTab === "cpp") panelOutput.textContent = emitCpp(s);
    else panelOutput.textContent = JSON.stringify(s, null, 2);
  }

  function dispatch(action: Parameters<typeof reducer>[1]) {
    const next = reducer(state, action);
    if (next !== state) {
      state = next;
      render(state, prev);
      refreshPanel(state);
      prev = state;
    }
  }

  attachInput(dispatch);

  let last = performance.now();
  function frame(now: number) {
    const dt = (now - last) / 1000;
    last = now;
    dispatch({ type: "TICK", dt });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  render(state, null);
  refreshPanel(state);
}

import { emitSlint, emitCpp } from "./transpile-preview";

main();
