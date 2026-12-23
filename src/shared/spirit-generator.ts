/**
 * Holiday Spirit Generator - Shared module for CLI and GitHub Pages
 * Generates Christmas-themed fun elements like jokes, trivia, activities, and countdowns
 */

// Christmas-themed jokes
const jokes = [
  "Why did the elf bring a ladder to the office? To reach the cloud!",
  "What do you call an obnoxious reindeer? Rude-olph!",
  "Why did the developer go broke during Christmas? Because he used up all his cache!",
  "What's a programmer's favorite Christmas carol? 'While(true) { bells.ring() }'",
  "Why do coders prefer dark mode during the holidays? Because light attracts bugs, even in December!",
  "What did the Git commit say on Christmas? 'Merge Christmas!'",
  "Why was the computer cold at Christmas? It left its Windows open!",
  "Why did Santa move the presents to the cloud? The sleigh was running out of storage.",
  "Why did Pip keep his code in the freezer? He heard there was a feature freeze.",
  "Which key opens Santa’s workshop? The one under the space bar. Please stop telling everyone.",
  "How do elves keep their branches tidy? They git prune.",
  "Pip filed a bug against the advent calendar. It only lets him open one window at a time.",
  "My snowman passed every test in staging. Production was in Florida.",
  "What do you call a cat on Christmas Eve? Santa Claws!",
];

// Keep the sources beside the holiday facts so the village can link to them.
const cards = [
  "Victoria and Albert Museum",
  "https://www.vam.ac.uk/articles/the-first-christmas-card",
];
const lights = [
  "Library of Congress",
  "https://blogs.loc.gov/loc/2020/12/a-seasonal-perennial-who-invented-christmas-tree-lights/",
];
const orbit = [
  "NASA",
  "https://www.nasa.gov/history/space-station-20th-music-on-iss/",
];
const triviaFacts = [
  [
    "Glassmakers in Germany once blew tiny glass fruits and nuts to hang on Christmas trees.",
    "Wiener Museum",
    "https://www.wmoda.com/trimming-the-tree/",
  ],
  [
    "A harmonica and a handful of bells went into orbit with Gemini 6. In December 1965, the astronauts surprised Mission Control with “Jingle Bells.”",
    ...orbit,
  ],
  [
    "“Jingle Bells” first appeared in print under another title, “The One Horse Open Sleigh.”",
    "Library of Congress",
    "https://blogs.loc.gov/music/2010/12/jingle-bells/",
  ],
  [
    "In 1882, Edward Johnson wired 80 red, white and blue bulbs by hand. His Christmas tree even spun around.",
    ...lights,
  ],
  [
    "The artist who drew Henry Cole’s 1843 Christmas card signed his copy with a tiny self-portrait. Try that on a stamp!",
    ...cards,
  ],
  [
    "Charles Dickens published A Christmas Carol the same year Henry Cole sent his first Christmas cards, in 1843.",
    ...cards,
  ],
  [
    "Train passengers passing Edison’s lab in 1880 got a Christmas light show from the electric bulbs strung outside.",
    ...lights,
  ],
  [
    "The harmonica played in orbit for Christmas in 1965 had just eight notes.",
    ...orbit,
  ],
  [
    "Henry Cole had a thousand Christmas cards printed in 1843, each with space to write a personal greeting.",
    ...cards,
  ],
];
export function triviaSource(fact: string) {
  const entry = triviaFacts.find(([text]) => text === fact);
  return entry ? { name: entry[1], url: entry[2] } : null;
}

// Festive activity suggestions
const activities = [
  "Build a snowman and give it a programmer's twist - maybe a keyboard as buttons!",
  "Watch a classic holiday movie like 'Home Alone' or 'Elf'",
  "Bake Christmas cookies in festive shapes",
  "Create a GitHub repo to track your New Year's resolutions",
  "Write a holiday-themed script or app",
  "Decorate your Christmas tree with tech-themed ornaments",
  "Have a hot cocoa coding session",
  "Read 'A Christmas Carol' by Charles Dickens",
  "Make a festive Spotify playlist",
  "Try your hand at Christmas caroling with friends",
  "Set up your development environment with a festive theme",
  "Contribute to an open-source project as a holiday gift to the community",
  "Create ASCII art of holiday characters",
  "Host a virtual holiday party with your remote team",
];

/**
 * Generates a random Christmas-themed joke
 * @returns A festive joke string
 */
export function generateJoke(): string {
  const randomIndex = Math.floor(Math.random() * jokes.length);
  return jokes[randomIndex];
}

/**
 * Returns random Christmas trivia or facts
 * @returns A trivia fact string
 */
export function randomTrivia(): string {
  const randomIndex = Math.floor(Math.random() * triviaFacts.length);
  return triviaFacts[randomIndex][0];
}

/**
 * Suggests a festive activity
 * @returns An activity suggestion string
 */
export function suggestActivity(): string {
  const randomIndex = Math.floor(Math.random() * activities.length);
  return activities[randomIndex];
}

/**
 * Calculates the time remaining to a specified date
 * @param targetDate - The target date (default: New Year's Day)
 * @returns An object with countdown information
 */
export function getCountdown(
  targetDate?: Date,
  now = new Date(),
): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  formatted: string;
} {
  const target = targetDate || new Date(now.getFullYear() + 1, 0, 1); // Default to next New Year
  const diff = target.getTime() - now.getTime();

  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalSeconds: 0,
      formatted: "The countdown has ended! 🎉",
    };
  }

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  const remainingHours = hours % 24;
  const remainingMinutes = minutes % 60;
  const remainingSeconds = seconds % 60;

  const unit = (n: number, label: string) =>
    n + " " + label + (n === 1 ? "" : "s");
  const formatted = [
    unit(days, "day"),
    unit(remainingHours, "hour"),
    unit(remainingMinutes, "minute"),
    unit(remainingSeconds, "second"),
  ].join(", ");

  return {
    days,
    hours: remainingHours,
    minutes: remainingMinutes,
    seconds: remainingSeconds,
    totalSeconds: seconds,
    formatted,
  };
}
