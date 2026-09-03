cmake_minimum_required(VERSION 3.21)
project(ipod-classic LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Slint — expects SLINT_DIR on CMAKE_PREFIX_PATH (see ~/.bashrc).
# Falls back to ~/.local/opt if not set.
if(NOT DEFINED ENV{SLINT_DIR})
    set(ENV{SLINT_DIR} "$ENV{HOME}/.local/opt/slint-1.8.0/Slint-cpp-1.8.0-Linux-x86_64")
endif()
list(APPEND CMAKE_PREFIX_PATH "$ENV{SLINT_DIR}")

find_package(Slint 1.8 REQUIRED)

add_executable(ipod src/main.cpp)
slint_target_sources(ipod generated/ipod.slint)
target_link_libraries(ipod PRIVATE Slint::Slint)
target_include_directories(ipod PRIVATE generated)
