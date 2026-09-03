// Pure state logic — no UI, no side effects.
// Both the web app and the generated C++ reducer are modeled on this.

import { LAYOUT, MENU, TRACKS } from "./index";
import type { IpodState, ScreenId } from "./types";

export function createInitialState(): IpodState {
  return {
    screen: "menu",
    selected: 0,
    stack: [],
    playing: false,
    trackIndex: 0,
    position: 0,
    battery: { level: 0.82, charging: false },
    viewMode: "2d",
    editing: false,
  };
}

export type Action =
  | { type: "WHEEL"; delta: number }
  | { type: "CENTER" }
  | { type: "MENU" }
  | { type: "PLAY_PAUSE" }
  | { type: "PREV" }
  | { type: "NEXT" }
  | { type: "TICK"; dt: number }
  | { type: "VIEW_MODE" };

export function itemsFor(state: IpodState) {
  if (state.screen === "menu") return MENU;
  if (state.screen === "music") return MUSIC;
  return MENU;
}

const MUSIC = [
  { id: "music" as ScreenId, label: "Playlists" },
  { id: "music" as ScreenId, label: "Artists" },
  { id: "music" as ScreenId, label: "Albums" },
  { id: "music" as ScreenId, label: "Songs" },
  { id: "music" as ScreenId, label: "Genres" },
  { id: "music" as ScreenId, label: "Composers" },
];

export function reducer(state: IpodState, action: Action): IpodState {
  switch (action.type) {
    case "WHEEL": {
      const items = itemsFor(state);
      const next = clamp(state.selected + action.delta, 0, items.length - 1);
      return next === state.selected ? state : { ...state, selected: next };
    }

    case "CENTER": {
      if (state.screen === "now-playing") {
        return { ...state, editing: !state.editing };
      }
      const items = itemsFor(state);
      const picked = items[state.selected];
      return { ...state, screen: picked.id, stack: [...state.stack, state.screen], selected: 0 };
    }

    case "MENU": {
      if (state.stack.length === 0) return { ...state, screen: "menu" };
      const stack = state.stack.slice();
      const prev = stack.pop()!;
      return { ...state, screen: prev, stack, selected: 0 };
    }

    case "PLAY_PAUSE": {
      if (state.screen !== "now-playing") {
        return { ...state, screen: "now-playing", stack: [...state.stack, state.screen], playing: true };
      }
      return { ...state, playing: !state.playing };
    }

    case "PREV": {
      if (state.screen === "now-playing") {
        return { ...state, position: Math.max(0, state.position - 5) };
      }
      return { ...state, trackIndex: (state.trackIndex - 1 + TRACKS.length) % TRACKS.length, position: 0 };
    }

    case "NEXT": {
      if (state.screen === "now-playing") {
        return { ...state, position: Math.min(duration(state), state.position + 5) };
      }
      return { ...state, trackIndex: (state.trackIndex + 1) % TRACKS.length, position: 0 };
    }

    case "VIEW_MODE": {
      const order = ["2d", "3d", "marquee", "ascii", "focus"] as const;
      const i = order.indexOf(state.viewMode);
      return { ...state, viewMode: order[(i + 1) % order.length] };
    }

    case "TICK": {
      // Advance playback + drain battery.
      let position = state.position;
      if (state.playing && state.screen === "now-playing") {
        position = Math.min(duration(state), state.position + action.dt);
        if (position >= duration(state)) {
          return { ...state, position, trackIndex: (state.trackIndex + 1) % TRACKS.length, playing: false };
        }
      }
      let level = state.battery.level;
      if (!state.battery.charging) {
        level = Math.max(0, state.battery.level - action.dt * 0.00005);
      }
      return { ...state, position, battery: { ...state.battery, level } };
    }
  }
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

export function duration(state: IpodState) {
  return TRACKS[state.trackIndex]?.duration ?? 0;
}

export function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}
