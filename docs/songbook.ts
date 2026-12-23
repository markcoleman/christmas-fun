import carols from "../carols.json";
import bells from "./art/carols/jingle-bells.mp3";
import deck from "./art/carols/deck-the-halls.mp3";
import night from "./art/carols/silent-night.mp3";
import wish from "./art/carols/we-wish-you.mp3";
import type { Sprite } from "./sprites";

// Line cues in seconds, adapted to the shorter edits from RocketKaraoke's
// CC BY 4.0 timing files (see ART.md). The CLI and web share the lyric text.
interface Track {
  src: string;
  cues: number[];
  art: Sprite;
  length: string;
}
const tracks: Record<string, Track> = {
  "jingle-bells": {
    src: bells,
    art: "bell",
    length: "0:47",
    cues: [
      5, 7.19, 10, 12.5, 15, 17.5, 19.69, 22.19, 25, 27.5, 30, 32.19, 35, 37.5,
      40, 42.19,
    ],
  },
  "silent-night": {
    src: night,
    art: "star",
    length: "1:41",
    cues: [7.5, 15, 22.5, 30, 37.5, 45, 52.5, 60, 67.5, 75, 82.5, 90],
  },
  "deck-the-halls": {
    src: deck,
    art: "tree",
    length: "0:45",
    cues: Array.from({ length: 16 }, (_, i) => 4.8 + 2.4 * i),
  },
  "we-wish-you": {
    src: wish,
    art: "santa",
    length: "0:30",
    cues: [
      4.77, 6.82, 8.86, 10.91, 12.95, 15, 17.05, 19.09, 21.14, 23.02, 24.85,
      26.69,
    ],
  },
};

export const book = carols.map((song) => {
  const track = tracks[song.id];
  const lyrics = song.lyrics.filter((l) => l.line);
  // The final refrain reprises the opening without asking the same question twice.
  if (song.id === "we-wish-you")
    lyrics.push(...lyrics.slice(0, 4).map((l) => ({ ...l, blank: null })));
  return { ...song, ...track, lyrics };
});
