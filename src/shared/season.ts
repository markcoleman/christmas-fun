import { getCountdown } from "./spirit-generator.js";
import stops from "../../docs/santa-journey.json" with { type: "json" };

export { stops };

// Wall-clock holidays are local. Santa's flight follows a single UTC schedule.
export function holidayClock(now = new Date()) {
  const christmas = new Date(now.getFullYear(), 11, 25);
  const celebrating = now.getMonth() === 11 && now.getDate() === 25;
  const afterChristmas = now.getMonth() === 11 && now.getDate() > 25;
  const target = afterChristmas
    ? new Date(now.getFullYear() + 1, 0, 1)
    : christmas;
  return {
    holiday: afterChristmas ? "New Year" : "Christmas",
    celebrating,
    ...getCountdown(target, now),
  };
}

export function flightAt(now = new Date()) {
  const time = now.getTime();
  const nextIndex = stops.findIndex(
    (stop) => Date.parse(stop.arrivalTime) > time,
  );
  if (nextIndex === 0)
    return { phase: "waiting", position: 0, stop: stops[0], next: stops[1] };
  if (nextIndex === -1)
    return {
      phase: "home",
      position: stops.length - 1,
      stop: stops[stops.length - 1],
      next: null,
    };

  const stop = stops[nextIndex - 1];
  const next = stops[nextIndex];
  const start = Date.parse(stop.arrivalTime);
  const fraction = (time - start) / (Date.parse(next.arrivalTime) - start);
  return { phase: "flying", position: nextIndex - 1 + fraction, stop, next };
}

const surprises = [
  [
    "Pocket orchestra",
    "Make a drum kit from three things on your desk. Play a carol for someone to guess.",
  ],
  [
    "Patch notes",
    "Write three tiny release notes for your year. Include one delightful bug you decided to keep.",
  ],
  [
    "Lost and found",
    "Hide a paper star in a book you love. Leave a message on the back for the next reader.",
  ],
  [
    "Secret signal",
    "Invent a secret knock with someone. Try it on the kitchen door at snack time.",
  ],
  [
    "Snow day",
    "Cut a snowflake from scrap paper. Hold it against a lamp to make it snow on the wall.",
  ],
  [
    "Tiny concert",
    "Hum the tune of a carol using only the word “beep.” See who joins in.",
  ],
  [
    "Five bright lights",
    "Take a short walk and find lights of five different colors.",
  ],
  [
    "Night shift",
    "Thank someone who keeps things running while everyone else is asleep.",
  ],
  [
    "The last cookie",
    "Draw a wanted poster for the elf who took the last cookie. Decide on a reward.",
  ],
  [
    "Pair programming",
    "Find a friend and draw a reindeer together. Take turns adding one line at a time.",
  ],
  [
    "Little time capsule",
    "Write a note to open next December. What do you hope is exactly the same?",
  ],
  [
    "Unexpected guest",
    "Put a tiny scarf on a houseplant or a favorite mug. Give it a name.",
  ],
  [
    "Bug report",
    "Describe a holiday mishap like a software bug. Include steps to reproduce it.",
  ],
  [
    "Snowball relay",
    "Roll up a pair of socks and try to land it in a basket from three different spots.",
  ],
  [
    "The good list",
    "Think of three people who made this year better. Tell one of them how.",
  ],
  [
    "Pixel chef",
    "Build a Christmas tree out of squares of paper. You only get sixteen pixels.",
  ],
  [
    "Skylight",
    "Find the brightest light in the night sky. Make up a name for it and a story to match.",
  ],
  [
    "Cookie cache",
    "Write out a favorite recipe from memory. Ask someone else which ingredient you forgot.",
  ],
  [
    "A very small map",
    "Draw the route from the front door to the cookies, as seen by a mouse.",
  ],
  [
    "Unplugged",
    "Put the screens to sleep for ten minutes and listen for the quietest sound in the room.",
  ],
  [
    "Choir practice",
    "Pick your favorite song and swap every other word for “snow.”",
  ],
  [
    "The wrapping challenge",
    "Wrap an oddly shaped object with scrap paper. Ask someone to guess what it is.",
  ],
  [
    "A light left on",
    "Send a little note to someone you haven’t seen this year. Tell them one thing you remember fondly.",
  ],
  [
    "Midnight dispatch",
    "Leave Santa a tiny review of last year’s delivery, complete with a star rating.",
  ],
  [
    "The best present",
    "Ask someone about the best gift they ever gave. Find out why they still remember it.",
  ],
  [
    "Boxing day",
    "Turn an empty box into a miniature home for a very tired elf.",
  ],
  [
    "Holiday remix",
    "Invent one tradition that takes less than a minute. Try it today.",
  ],
  [
    "Your credits roll",
    "If this year were a film, who would get a special thank-you at the end?",
  ],
  ["Wish upon a byte", "Write a wish for next year in exactly eight words."],
  [
    "Keep one thing",
    "Choose one tiny habit from this year to carry into the next.",
  ],
  [
    "The countdown",
    "Make up your own countdown from ten. Give each number a favorite memory.",
  ],
];

export function dailyGift(now = new Date()) {
  const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
  const [title, activity] = surprises[now.getDate() - 1];
  return { date, title, activity };
}

export function flightSummary(now = new Date()) {
  const { phase, stop, next } = flightAt(now);
  const status =
    phase === "waiting"
      ? "Takeoff " + new Date(stop.arrivalTime).toLocaleString()
      : phase === "home"
        ? "Back at the North Pole"
        : stop.city + " → " + next?.city;
  return (
    "Santa Tracker · Simulation · " +
    status +
    " · " +
    stop.deliveries.toLocaleString() +
    " presents delivered"
  );
}
