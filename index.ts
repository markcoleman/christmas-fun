import { pathToFileURL } from "node:url";
import chalk from "chalk";
import { christmasTree, santaClaus } from "./asciiArt.js";
import { logWithDelay } from "./logWithDelay.js";
import {
  runEasterEgg,
  maybeShowSanta,
  onCallEasterEgg,
  debugEasterEgg,
  codeCoverage,
} from "./easterEggs.js";
import {
  generateJoke,
  randomTrivia,
  suggestActivity,
  getCountdown,
  triviaSource,
} from "./src/shared/spirit-generator.js";
import { dailyGift, holidayClock, flightSummary } from "./src/shared/season.js";
import { levelCount, treeLights } from "./src/shared/lights.js";
import english from "./story.en.json" with { type: "json" };
import spanish from "./story.es.json" with { type: "json" };

const colors: Record<string, (message: string) => string> = {
  cyan: chalk.cyan,
  green: chalk.green,
  yellow: chalk.yellow,
  magenta: chalk.magenta,
  greenBright: chalk.greenBright,
  whiteBright: chalk.whiteBright,
  bold: chalk.bold,
};

export async function main(): Promise<void> {
  const lang = process.env.LANGUAGE || "en";
  const es = lang === "es";
  if (process.stdout.isTTY) console.clear();
  if (!["en", "es"].includes(lang))
    console.error("No translation found. Falling back to English.");
  await runEasterEgg();
  console.log(christmasTree);
  console.log(
    chalk.bold.yellow(
      es
        ? "Calle del Faro, número cero · Navidad 2026"
        : "Zero, Lighthouse Lane · Christmas 2026",
    ),
  );
  await maybeShowSanta(santaClaus);
  await onCallEasterEgg();
  await debugEasterEgg();
  for (const { text, color, delay } of es ? spanish : english) {
    await logWithDelay((colors[color] || chalk.white)(text), delay);
  }
  await codeCoverage();
}

const help = `🎄 Christmas Fun · December 2026

  npm start                    Read Zero, Lighthouse Lane
  LANGUAGE=es npm start        Read in Spanish
  npm start -- --fast          Skip the pauses
  npm run dev                  Explore the village in a browser
  npm run karaoke              Sing or play the lyric challenge
  npm run mcp                  Start the built MCP server over stdio

  npm start -- today           Open your daily gift
  npm start -- track           Follow the simulated flight
  npm start -- lights 2 A1     Play Tree Lights (levels 1–${levelCount}, optional --hint)
  npm start -- joke            Hear a Christmas joke
  npm start -- trivia          Learn a holiday fact
  npm start -- activity        Pick a festive activity
  npm start -- countdown       Count down to New Year’s Day
  npm start -- help            Show these commands`;

export async function run(args: string[]) {
  const [command, ...rest] = args.filter((arg) => arg !== "--fast");
  switch (command?.toLowerCase()) {
    case undefined:
    case "story":
      return main();
    case "help":
    case "--help":
    case "-h":
      return console.log(help);
    case "today": {
      const gift = dailyGift();
      const clock = holidayClock();
      console.log(
        chalk.cyanBright(
          clock.celebrating
            ? "Merry Christmas!"
            : clock.formatted + " until " + clock.holiday,
        ),
      );
      console.log(chalk.yellow("🎁 " + gift.title), "\n" + gift.activity);
      return;
    }
    case "track":
      return console.log(flightSummary());
    case "lights": {
      const [n = "1", ...moves] = rest.filter((arg) => arg !== "--hint");
      const game = treeLights(Number(n), moves);
      console.log(
        chalk.cyanBright(
          `Tree Lights · Level ${n} · ${moves.length} move${moves.length === 1 ? "" : "s"} · Par ${game.par}`,
        ),
      );
      console.log(chalk.yellow(game.board));
      if (game.solved)
        return console.log(chalk.greenBright("Every bulb is lit!"));
      console.log(
        "Light every bulb. A move flips it and its neighbors up, down, left and right.",
      );
      if (rest.includes("--hint")) console.log("Try " + game.hint + " next.");
      console.log(
        "Append your next bulb to npm start -- lights " +
          [n, ...moves].join(" "),
      );
      return;
    }
    case "joke":
      return console.log(chalk.yellow("🎅 " + generateJoke()));
    case "trivia": {
      const fact = randomTrivia();
      const source = triviaSource(fact);
      console.log(chalk.green("🎄 " + fact));
      if (source) console.log(source.name + " · " + source.url);
      return;
    }
    case "activity":
      return console.log(chalk.magenta("✨ " + suggestActivity()));
    case "countdown":
      return console.log(
        chalk.cyanBright("New Year’s countdown · " + getCountdown().formatted),
      );
    default:
      throw new Error("Unknown command. Run npm start -- help for the list.");
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  run(process.argv.slice(2)).catch((error) => {
    console.error(chalk.red(error.message));
    process.exitCode = 1;
  });
}
