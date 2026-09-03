// Core types — the single source of truth for the iPod product.
// Consumed by: web renderer, transpiler, native C++ (via generated code).

export type ScreenId =
  | "menu"
  | "now-playing"
  | "music"
  | "about"
  | "settings";

export interface MenuItem {
  id: ScreenId;
  label: string;
  /** Optional submenu items (flattened for the wheel). */
  children?: MenuItem[];
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  /** Duration in seconds. */
  duration: number;
}

export interface Battery {
  /** 0..1 */
  level: number;
  charging: boolean;
}

export type ViewMode = "2d" | "3d" | "marquee" | "ascii" | "focus";

/** The complete product state. UI = f(state). */
export interface IpodState {
  screen: ScreenId;
  /** Selected index within the current flat menu. */
  selected: number;
  /** Breadcrumb stack for menu navigation. */
  stack: ScreenId[];
  playing: boolean;
  trackIndex: number;
  /** Current playback position in seconds. */
  position: number;
  battery: Battery;
  viewMode: ViewMode;
  /** Whether the Now Playing screen is in edit mode. */
  editing: boolean;
}

/** Layout + theme constants shared across renderers. */
export const LAYOUT = {
  // iPod case dimensions (logical px).
  caseW: 320,
  caseH: 560,
  caseRadius: 28,
  // Screen inset within the case.
  screenInsetX: 24,
  screenInsetY: 56,
  screenW: 272,
  screenH: 216,
  screenRadius: 6,
  // Click wheel geometry (center-bottom of case).
  wheelCx: 160,
  wheelCy: 430,
  wheelRadius: 96,
  centerRadius: 36,
  // Classic LCD palette.
  screenBg: "#aeb194",
  screenFg: "#2d3a1e",
  screenHi: "#3a4a28",
  accent: "#6c8c3f",
  case: "#d8d8da",
  caseDark: "#b8b8bc",
} as const;

export const VIEW_MODES: ViewMode[] = ["2d", "3d", "marquee", "ascii", "focus"];
