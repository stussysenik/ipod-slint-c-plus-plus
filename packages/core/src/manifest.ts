// Declarative source of truth — the transpiler reads this to emit Slint + C++.
import type { MenuItem, Track } from "./types";

export const MENU: MenuItem[] = [
  { id: "music", label: "Music" },
  { id: "now-playing", label: "Now Playing" },
  { id: "settings", label: "Settings" },
  { id: "about", label: "About" },
];

export const MUSIC_SUBMENU: MenuItem[] = [
  { id: "music", label: "Playlists" },
  { id: "music", label: "Artists" },
  { id: "music", label: "Albums" },
  { id: "music", label: "Songs" },
  { id: "music", label: "Genres" },
  { id: "music", label: "Composers" },
];

export const TRACKS: Track[] = [
  { id: "t1", title: "Digital Love", artist: "Daft Punk", album: "Discovery", duration: 301 },
  { id: "t2", title: "Instant Crush", artist: "Daft Punk", album: "Random Access Memories", duration: 337 },
  { id: "t3", title: "Nightcall", artist: "Kavinsky", album: "OutRun", duration: 256 },
  { id: "t4", title: "Tech Noir", artist: "Gunship", album: "Gunship", duration: 284 },
  { id: "t5", title: "Resonance", artist: "HOME", album: "Odyssey", duration: 215 },
  { id: "t6", title: "Sunset", artist: "The Midnight", album: "Endless Summer", duration: 328 },
  { id: "t7", title: "Turbo Killer", artist: "Carpenter Brut", album: "Trilogy", duration: 237 },
  { id: "t8", title: "Le Perv", artist: "Carpenter Brut", album: "Trilogy", duration: 198 },
];
