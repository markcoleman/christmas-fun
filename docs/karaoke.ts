import { layout, find, icon, award, toast, toggleAudio } from "./ui";
import { soundOn } from "./sound";
import { snow } from "./weather";
import { pixel } from "./sprites";
import { book } from "./songbook";
import "./karaoke.css";

layout("Karaoke");
snow();
const tracks = find(".songs");
const singer = find(".singer");
const audio = find<HTMLAudioElement>("audio");
const form = find<HTMLFormElement>("#guess");
const answer = find<HTMLInputElement>("#answer");
const play = find<HTMLButtonElement>("#play");
const feedback = find("#feedback");
const progress = find<HTMLProgressElement>("progress");
const rate = find<HTMLSelectElement>("#rate");
const mute = find("#track-mute");
let song = book[0],
  quiz = false,
  index = -1,
  lastSolved = -1,
  score = 0,
  frame = 0;
let state: "ready" | "playing" | "paused" | "guessing" | "done" = "ready";
let soundChosen = false;

find("#shuffle").insertAdjacentHTML("afterbegin", icon("Dices", 18));
find("#shuffle").onclick = () =>
  select(book[Math.floor(Math.random() * book.length)]);
find("#reset").innerHTML = icon("RotateCcw");
find("#back").insertAdjacentHTML("afterbegin", icon("ArrowLeft", 17));

for (const entry of book) {
  const button = document.createElement("button");
  button.className = "album";
  button.innerHTML = `<span>${pixel(entry.art, 79)}</span><strong>${entry.title}</strong>
    <small>${entry.difficulty} · ${entry.length}</small>`;
  button.onclick = () => select(entry);
  find("#tracks").append(button);
}

function select(entry: typeof song) {
  song = entry;
  audio.src = song.src;
  tracks.hidden = true;
  singer.hidden = false;
  find("#title").textContent = song.title;
  reset();
  play.focus({ preventScroll: true });
}
function syncSound() {
  audio.muted = !soundOn();
  mute.innerHTML = icon(audio.muted ? "VolumeX" : "Volume2");
  mute.setAttribute("aria-pressed", String(!audio.muted));
}
mute.onclick = toggleAudio;
document.addEventListener("soundchange", () => {
  soundChosen = true;
  syncSound();
});
syncSound();

function showControls() {
  form.hidden = state !== "guessing";
  play.disabled = state === "guessing";
  play.innerHTML =
    icon(state === "playing" ? "Pause" : "Play") +
    {
      ready: "Play song",
      playing: "Pause",
      paused: "Resume",
      guessing: "Waiting",
      done: "Play again",
    }[state];
  find("#points").hidden = !quiz;
  find("#points").textContent = score + " pts";
  find("#sing").setAttribute("aria-pressed", String(!quiz));
  find("#quiz").setAttribute("aria-pressed", String(quiz));
  find("#mode-tip").textContent = quiz
    ? "Music pauses on a missing word. Type your answer for 10 points or skip to reveal it."
    : "Sing the gold line. The next line waits below.";
}
function reset() {
  cancelAnimationFrame(frame);
  audio.pause();
  audio.currentTime = 0;
  index = lastSolved = -1;
  score = 0;
  state = "ready";
  feedback.textContent = "";
  showControls();
  update();
}
function showLyric(i: number) {
  if (i < 0 || i >= song.lyrics.length) return "";
  const { line, blank } = song.lyrics[i];
  return quiz && blank && i > lastSolved
    ? line.replace(new RegExp(blank, "i"), "_____")
    : line;
}
function duration(t: number) {
  return Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
}
function update() {
  const t = audio.currentTime;
  const current = song.cues.filter((s) => s <= t).length - 1;
  progress.value = audio.duration ? (100 * t) / audio.duration : 0;
  find("#elapsed").textContent = duration(t) + " / " + song.length;
  if (index !== current) {
    feedback.textContent = "";
    index = current;
    if (quiz && index > lastSolved && song.lyrics[index]?.blank) {
      audio.pause();
      state = "guessing";
      showControls();
      answer.value = "";
      answer.focus();
    }
  }
  const line =
    index < 0
      ? state === "ready"
        ? "Ready to sing?"
        : "Get ready · " + Math.ceil(song.cues[0] - t)
      : showLyric(index);
  // Consecutive lines can be identical, but their neighbors still change.
  for (const [id, text] of [
    ["#before", showLyric(index - 1)],
    ["#current", line],
    ["#after", showLyric(index + 1)],
  ]) {
    const caption = find(id);
    if (caption.textContent !== text) caption.textContent = text;
  }
}
function tick() {
  if (state !== "playing") return;
  update();
  frame = requestAnimationFrame(tick);
}
function pause() {
  if (state !== "playing") return;
  cancelAnimationFrame(frame);
  audio.pause();
  state = "paused";
  showControls();
}
function resume() {
  if (!soundChosen) toggleAudio();
  audio.playbackRate = Number(rate.value);
  state = "playing";
  showControls();
  void audio.play().catch((error) => {
    if (error.name !== "AbortError") {
      pause();
      toast("This track couldn’t play. Try another carol.");
    }
  });
  cancelAnimationFrame(frame);
  tick();
}
play.onclick = () => {
  if (state === "playing") return pause();
  if (state === "done") reset();
  resume();
};
function check(value: string) {
  const word = song.lyrics[index]?.blank;
  if (!word || state !== "guessing") return;
  lastSolved = index;
  const correct = value.trim().toLowerCase() === word.toLowerCase();
  if (correct) score += 10;
  feedback.textContent = correct
    ? "That’s it! +10 points"
    : "The word was “" + word + "”.";
  resume();
  play.focus({ preventScroll: true });
}
form.onsubmit = (e) => {
  e.preventDefault();
  check(answer.value);
};
find("#skip").onclick = () => check("");
find("#reset").onclick = reset;
find("#sing").onclick = () => {
  if (quiz) {
    quiz = false;
    reset();
  }
};
find("#quiz").onclick = () => {
  if (!quiz) {
    quiz = true;
    reset();
  }
};
rate.onchange = () => {
  audio.playbackRate = Number(rate.value);
};
find("#back").onclick = () => {
  reset();
  singer.hidden = true;
  tracks.hidden = false;
  find<HTMLElement>(".album").focus({ preventScroll: true });
};
audio.onended = () => {
  cancelAnimationFrame(frame);
  state = "done";
  progress.value = 100;
  const total = song.lyrics.filter((l) => l.blank).length;
  find("#before").textContent = "Song complete";
  find("#current").textContent = quiz
    ? score / 10 + " / " + total + " correct"
    : "Bravo!";
  find("#after").textContent = quiz
    ? Math.round((score * 10) / total) + "% accuracy"
    : "You finished " + song.title + "!";
  feedback.textContent = "";
  showControls();
  award("carol");
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
