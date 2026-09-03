// Preview of the transpiler output shown in the web panel. Mirrors packages/transpiler.
import { LAYOUT, TRACKS, duration, formatTime } from "@ipod/core";
import type { IpodState } from "@ipod/core";

export function emitSlint(_state: IpodState): string {
  return `// Generated from manifest — do not edit by hand.
// Re-run: pnpm transpile

import { VerticalBox, HorizontalBox, LineEdit } from "std-widgets.slint";

export component IpodCase inherits Rectangle {
    width: ${LAYOUT.caseW}px;
    height: ${LAYOUT.caseH}px;
    background: #d8d8da;
    border-radius: ${LAYOUT.caseRadius}px;

    VerticalBox {
        padding: ${LAYOUT.screenInsetY}px ${LAYOUT.screenInsetX}px;

        IpodScreen { }
        ClickWheel { }
    }
}

component IpodScreen inherits Rectangle {
    width: ${LAYOUT.screenW}px;
    height: ${LAYOUT.screenH}px;
    background: ${LAYOUT.screenBg};
    border-radius: ${LAYOUT.screenRadius}px;

    // Status bar
    HorizontalBox {
        height: 18px;
        Text { text: "iPod"; color: ${LAYOUT.screenFg}; }
        BatteryIndicator { }
    }

    // Screen router — driven by state.screen
    if state.screen == "menu": MenuList { }
    if state.screen == "now-playing": NowPlaying { }
    if state.screen == "about": AboutScreen { }
    if state.screen == "settings": SettingsScreen { }
}

component ClickWheel inherits TouchArea {
    property <float> rotation;
    property <[MenuItems]> items;

    // Center select
    center => { root.center_pressed(); }
    // Rotation delta from pointer drag
    moved => { root.wheel_delta(rotation - last); }
}
`;
}

export function emitCpp(state: IpodState): string {
  const t = TRACKS[state.trackIndex];
  return `// Generated from manifest — model after packages/core/src/state.cpp
#include "ipod.hpp"

namespace ipod {

State initial() {
    return State{
        .screen = Screen::Menu,
        .selected = 0,
        .playing = false,
        .track_index = 0,
        .position = 0.0f,
        .battery = {0.82f, false},
        .view_mode = View::V2D,
        .editing = false,
    };
}

State reduce(State s, Action a) {
    switch (a.type) {
    case Action::Wheel:
        s.selected = clamp(s.selected + a.delta, 0, item_count(s) - 1);
        break;
    case Action::Center:
        if (s.screen == Screen::NowPlaying) s.editing = !s.editing;
        else s = navigate_forward(s, selected_item(s));
        break;
    case Action::Menu:
        s = navigate_back(s);
        break;
    case Action::PlayPause:
        if (s.screen != Screen::NowPlaying) {
            s.screen = Screen::NowPlaying; s.playing = true;
        } else s.playing = !s.playing;
        break;
    case Action::Prev:
        if (s.screen == Screen::NowPlaying) s.position = max(0.0f, s.position - 5);
        else { s.track_index = (s.track_index - 1 + ${TRACKS.length}) % ${TRACKS.length}; s.position = 0; }
        break;
    case Action::Next:
        if (s.screen == Screen::NowPlaying) s.position = min(duration(s), s.position + 5);
        else { s.track_index = (s.track_index + 1) % ${TRACKS.length}; s.position = 0; }
        break;
    case Action::Tick:
        if (s.playing && s.screen == Screen::NowPlaying) {
            s.position += a.dt;
            if (s.position >= duration(s)) { s.track_index = (s.track_index + 1) % ${TRACKS.length}; s.playing = false; }
        }
        if (!s.battery.charging) s.battery.level = max(0.0f, s.battery.level - a.dt * 0.00005f);
        break;
    }
    return s;
}

} // namespace ipod
`;
}
