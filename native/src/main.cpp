// iPod Classic — native entry point.
// Slint UI is generated from the manifest; this file wires input + state.

#include <slint.h>
#include "ipod.hpp"

using namespace ipod;

int main() {
    State state = {};

    // Build the menu structs from generated data.
    // (In a full build these are bound via Slint's property system.)

    auto handle_wheel = [&](int delta) {
        state = reduce(state, {ActionType::Wheel, delta});
    };
    auto handle_center = [&] {
        state = reduce(state, {ActionType::Center});
    };
    auto handle_menu = [&] {
        state = reduce(state, {ActionType::Menu});
    };
    auto handle_play = [&] {
        state = reduce(state, {ActionType::PlayPause});
    };

    // Main loop tick.
    auto last = std::chrono::steady_clock::now();
    while (true) {
        auto now = std::chrono::steady_clock::now();
        float dt = std::chrono::duration<float>(now - last).count();
        last = now;
        state = reduce(state, {ActionType::Tick, 0, dt});
        std::this_thread::sleep_for(std::chrono::milliseconds(16));
    }
}
