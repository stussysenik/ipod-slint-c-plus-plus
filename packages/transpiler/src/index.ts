// Reads the shared manifest, emits Slint + C++.  Run: pnpm transpile
import { LAYOUT, MENU, MUSIC_SUBMENU, TRACKS } from "@ipod/core";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "../../../native/generated");
const MUSIC_LEN = MUSIC_SUBMENU.length;

function ensureDir(p: string) { mkdirSync(p, { recursive: true }); }

function emitSlint(): string {
  const header = `// ╔══════════════════════════════════════════════════════════════╗
// ║  GENERATED — do not edit by hand.                            ║
// ║  Source: packages/core/src/manifest.ts                         ║
// ║  Regenerate: pnpm transpile                                    ║
// ╚══════════════════════════════════════════════════════════════╝

import { VerticalBox, HorizontalBox, LineEdit } from "std-widgets.slint";

`;

  // ── 1. Type definitions — enums first, then structs that reference them ────
  const types = `export enum Screen {
    Menu,
    Music,
    NowPlaying,
    About,
    Settings,
}

export struct ScreenState {
    screen: Screen,
    selected: int,
    playing: bool,
    position: float,
    track-index: int,
    battery-level: float,
    editing: bool,
}

export struct MenuItems {
    label: string,
    id: int,
}

`;

  // ── 2. Inline helpers ──────────────────────────────────────────────────────
  // Slint 1.8 has no free functions; all logic is inlined in property bindings.
  const functions = "";

  // ── 3. Components — leaf-first, containers after what they use ──────────────
  const components = `// ── Leaf components (no internal dependencies) ───────────────────────────────

component BatteryIcon inherits Rectangle {
    in property <float> level;
    width: 18px; height: 9px;

    Rectangle {
        width: 16px; height: 9px;
        border-width: 1px; border-color: ${LAYOUT.screenFg}; border-radius: 2px;
        Rectangle {
            height: 100%;
            width: parent.width * root.level;
            background: ${LAYOUT.screenFg};
        }
    }
}

component MenuRow inherits Rectangle {
    in property <string> label;
    in property <bool> is_selected;
    height: 28px;
    background: is_selected ? ${LAYOUT.screenFg} : transparent;

    Text {
        text: root.label;
        color: is_selected ? ${LAYOUT.screenBg} : ${LAYOUT.screenFg};
        font-size: 14px;
        font-weight: 600;
        vertical-alignment: center;
        x: 8px;
    }
    Text {
        text: "▶";
        color: is_selected ? ${LAYOUT.screenBg} : ${LAYOUT.screenFg};
        font-size: 12px;
        x: parent.width - 20px;
        vertical-alignment: center;
    }
}

component ProgressBar inherits Rectangle {
    in property <float> position;
    in property <string> elapsed;
    in property <string> remaining;
    height: 20px;

    HorizontalBox {
        Text { text: root.elapsed; font-size: 10px; color: ${LAYOUT.screenFg}; }
        Rectangle {
            height: 6px;
            background: ${LAYOUT.screenHi};
            border-width: 1px;
            border-color: ${LAYOUT.screenFg};
            border-radius: 1px;
            Rectangle {
                height: 100%;
                width: parent.width * root.position;
                background: ${LAYOUT.screenFg};
            }
        }
        Text { text: root.remaining; font-size: 10px; color: ${LAYOUT.screenFg}; }
    }
}

component AboutScreen inherits Rectangle {
    VerticalBox { padding: 8px; Text { text: "About"; font-weight: 700; } }
}

component SettingsScreen inherits Rectangle {
    in property <ScreenState> state;
    VerticalBox { padding: 8px; Text { text: "Settings"; font-weight: 700; } }
}

// ── Composite components ─────────────────────────────────────────────────────

component MenuList inherits Rectangle {
    in property <[MenuItems]> items;
    in property <int> selected;

    for item[i] in items : MenuRow {
        y: i * 28px;
        label: item.label;
        is_selected: i == selected;
    }
}

component NowPlaying inherits Rectangle {
    in property <ScreenState> state;

    VerticalBox {
        padding: 6px;
        spacing: 4px;

        Text { text: "Digital Love"; font-size: 14px; font-weight: 700; color: ${LAYOUT.screenFg}; }
        Text { text: "Daft Punk"; font-size: 13px; color: ${LAYOUT.screenFg}; }
        Text { text: "Discovery"; font-size: 11px; color: ${LAYOUT.screenFg}; opacity: 0.7; }

        Rectangle { height: 1px; background: ${LAYOUT.screenHi}; }

        ProgressBar {
            position: root.state.position / 301;
            elapsed: "1:23";
            remaining: "3:18";
        }

        Text {
            text: root.state.editing ? "EDITING" : "center: edit";
            font-size: 10px;
            color: ${LAYOUT.screenFg};
            opacity: 0.6;
            horizontal-alignment: center;
        }
    }
}

component IpodScreen inherits Rectangle {
    in property <ScreenState> state;
    in property <[MenuItems]> menu_items;
    in property <[MenuItems]> music_items;

    width: ${LAYOUT.screenW}px;
    height: ${LAYOUT.screenH}px;
    background: ${LAYOUT.screenBg};
    border-radius: ${LAYOUT.screenRadius}px;

    VerticalBox {
        padding: 6px;
        spacing: 4px;

        HorizontalBox {
            height: 18px;
            Text {
                text: root.state.playing ? "▶" : "❚❚";
                color: ${LAYOUT.screenFg};
                font-size: 11px;
            }
            Text {
                text: root.state.screen == Screen.Menu ? "iPod"
                    : root.state.screen == Screen.Music ? "Music"
                    : root.state.screen == Screen.NowPlaying ? "Now Playing"
                    : root.state.screen == Screen.About ? "About"
                    : "Settings";
                color: ${LAYOUT.screenFg};
                font-size: 12px;
                font-weight: 700;
                horizontal-alignment: center;
            }
            BatteryIcon { level: root.state.battery-level; }
        }

        if root.state.screen == Screen.Menu : MenuList {
            items: root.menu_items;
            selected: root.state.selected;
        }
        if root.state.screen == Screen.Music : MenuList {
            items: root.music_items;
            selected: root.state.selected;
        }
        if root.state.screen == Screen.NowPlaying : NowPlaying {
            state: root.state;
        }
        if root.state.screen == Screen.About : AboutScreen { }
        if root.state.screen == Screen.Settings : SettingsScreen {
            state: root.state;
        }
    }
}

component ClickWheel inherits TouchArea {
    width: 192px; height: 192px;
    callback center();
    callback rotated();
    callback rotated-back();
    callback menu();
    callback play();
}

`;

  // ── 4. Root component — last ───────────────────────────────────────────────
  const root = `export component IpodCase inherits Window {
    width: ${LAYOUT.caseW}px;
    height: ${LAYOUT.caseH}px;

    in property <[MenuItems]> menu_items;
    in property <[MenuItems]> music_items;
    in property <ScreenState> state;

    callback center_pressed();
    callback wheel_delta(float);
    callback menu_pressed();
    callback play_pause();

    Rectangle {
    width: ${LAYOUT.caseW}px;
    height: ${LAYOUT.caseH}px;
    background: @linear-gradient(180deg, #e4e4e6, #b8b8bc);
    border-radius: ${LAYOUT.caseRadius}px;

    VerticalBox {
        padding-top: ${LAYOUT.screenInsetY}px;
        padding-left: ${LAYOUT.screenInsetX}px;
        padding-right: ${LAYOUT.screenInsetX}px;
        spacing: 0px;

        IpodScreen {
            state: root.state;
            menu_items: root.menu_items;
            music_items: root.music_items;
        }

        ClickWheel {
            center => { root.center_pressed(); }
            rotated => { root.wheel_delta(1); }
            rotated-back => { root.wheel_delta(-1); }
            menu => { root.menu_pressed(); }
            play => { root.play_pause(); }
        }
    }
    } // end case Rectangle
}
`;

  return header + types + functions + components + root;
}

// ---------------------------------------------------------------------------
// C++ emitter
// ---------------------------------------------------------------------------

function emitCpp(): string {
  const menuLabels = MENU.map((m) => `        "${m.label}",`).join("\n");
  const musicLabels = MUSIC_SUBMENU.map((m) => `        "${m.label}",`).join("\n");
  const tracks = TRACKS.map((t) => `        {"${t.title}", "${t.artist}", "${t.album}", ${t.duration}},`).join("\n");

  return `// ╔══════════════════════════════════════════════════════════════╗
// ║  GENERATED — do not edit by hand.                            ║
// ║  Source: packages/core/src/manifest.ts + state.ts              ║
// ║  Regenerate: pnpm transpile                                    ║
// ╚══════════════════════════════════════════════════════════════╝

#pragma once

#include <array>
#include <string>
#include <string_view>

namespace ipod {

enum class Screen { Menu, Music, NowPlaying, About, Settings };
enum class View { V2D, V3D, Marquee, Ascii, Focus };

struct Track {
    std::string_view title;
    std::string_view artist;
    std::string_view album;
    float duration;
};

struct Battery { float level; bool charging; };

struct State {
    Screen screen = Screen::Menu;
    int selected = 0;
    int track_index = 0;
    bool playing = false;
    float position = 0.0f;
    Battery battery{0.82f, false};
    View view = View::V2D;
    bool editing = false;
};

// ── Data ────────────────────────────────────────────────────────────────

inline constexpr std::array<Track, ${TRACKS.length}> tracks{ {
${tracks}
} };

inline constexpr std::array<std::string_view, ${MENU.length}> menu{
${menuLabels}
};

inline constexpr std::array<std::string_view, ${MUSIC_LEN}> music{
${musicLabels}
};

// ── Reducer ──────────────────────────────────────────────────────────────

enum class ActionType { Wheel, Center, Menu, PlayPause, Prev, Next, Tick, ViewMode };

struct Action {
    ActionType type;
    int delta = 0;
    float dt = 0.0f;
};

constexpr int clampi(int v, int lo, int hi) { return v < lo ? lo : (v > hi ? hi : v); }

inline State reduce(State s, Action a) {
    switch (a.type) {
    case ActionType::Wheel: {
        int n = (s.screen == Screen::Music) ? music.size() : menu.size();
        s.selected = clampi(s.selected + a.delta, 0, static_cast<int>(n) - 1);
        break;
    }
    case ActionType::Center:
        if (s.screen == Screen::NowPlaying) { s.editing = !s.editing; }
        break;
    case ActionType::Menu:
        s.screen = Screen::Menu;
        s.selected = 0;
        break;
    case ActionType::PlayPause:
        if (s.screen != Screen::NowPlaying) {
            s.screen = Screen::NowPlaying;
            s.playing = true;
        } else {
            s.playing = !s.playing;
        }
        break;
    case ActionType::Prev:
        if (s.screen == Screen::NowPlaying) {
            s.position = s.position > 5.0f ? s.position - 5.0f : 0.0f;
        } else {
            s.track_index = (s.track_index - 1 + static_cast<int>(tracks.size()))
                            % static_cast<int>(tracks.size());
            s.position = 0.0f;
        }
        break;
    case ActionType::Next:
        if (s.screen == Screen::NowPlaying) {
            s.position = s.position + 5.0f < tracks[s.track_index].duration
                         ? s.position + 5.0f : tracks[s.track_index].duration;
        } else {
            s.track_index = (s.track_index + 1) % static_cast<int>(tracks.size());
            s.position = 0.0f;
        }
        break;
    case ActionType::Tick:
        if (s.playing && s.screen == Screen::NowPlaying) {
            s.position += a.dt;
            if (s.position >= tracks[s.track_index].duration) {
                s.track_index = (s.track_index + 1) % static_cast<int>(tracks.size());
                s.playing = false;
            }
        }
        if (!s.battery.charging) {
            s.battery.level = s.battery.level > a.dt * 0.00005f
                              ? s.battery.level - a.dt * 0.00005f : 0.0f;
        }
        break;
    case ActionType::ViewMode: break;
    }
    return s;
}

} // namespace ipod
`;
}

// ---------------------------------------------------------------------------
// Entry
// ---------------------------------------------------------------------------

function main() {
  ensureDir(OUT);
  const slint = emitSlint();
  const cpp = emitCpp();
  writeFileSync(resolve(OUT, "ipod.slint"), slint);
  writeFileSync(resolve(OUT, "ipod.hpp"), cpp);
  console.log(`✓ emitted native/generated/ipod.slint (${slint.length} bytes)`);
  console.log(`✓ emitted native/generated/ipod.hpp   (${cpp.length} bytes)`);
}

main();
