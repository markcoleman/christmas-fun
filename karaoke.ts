import sourceCarols from "./carols.json" with { type: "json" };
import { pathToFileURL } from "node:url";
import chalk from "chalk";
import readline from "readline";
import { logWithDelay } from "./logWithDelay.js";
import { santaClaus } from "./asciiArt.js";

interface LyricLine {
  line: string;
  time: number;
  blank: string | null;
}

interface Carol {
  id: string;
  title: string;
  difficulty: string;
  lyrics: LyricLine[];
}

const carolsData: Carol[] = sourceCarols;

type Ask = (question: string) => Promise<string>;
class EndOfInput extends Error {}

/**
 * Display main menu and get user choice
 */
async function showMainMenu(ask: Ask): Promise<string> {
  console.log(chalk.cyan("\n🎄🎅 Christmas Carol Karaoke 🎅🎄\n"));
  console.log(chalk.yellow("Select a mode:\n"));
  console.log(chalk.white("1. Sing-Along Mode (just enjoy the lyrics)"));
  console.log(chalk.white("2. Karaoke Mode (fill in the blanks!)"));
  console.log(chalk.white("3. Exit\n"));

  const choice = await ask(chalk.green("Enter your choice (1-3): "));
  return choice;
}

/**
 * Display carol selection menu
 */
async function selectCarol(ask: Ask): Promise<Carol | null> {
  console.log(chalk.cyan("\n🎵 Available Carols:\n"));

  carolsData.forEach((carol, index) => {
    console.log(
      chalk.white(`${index + 1}. ${carol.title} (${carol.difficulty})`),
    );
  });
  console.log(chalk.white(`${carolsData.length + 1}. Random carol`));
  console.log(chalk.white(`${carolsData.length + 2}. Back to main menu\n`));

  const choice = await ask(
    chalk.green(`Select a carol (1-${carolsData.length + 2}): `),
  );
  const choiceNum = Number(choice);

  if (choiceNum === carolsData.length + 2) {
    return null; // Back to menu
  }

  if (choiceNum === carolsData.length + 1) {
    // Random carol
    const randomIndex = Math.floor(Math.random() * carolsData.length);
    return carolsData[randomIndex];
  }

  if (
    Number.isInteger(choiceNum) &&
    choiceNum >= 1 &&
    choiceNum <= carolsData.length
  ) {
    return carolsData[choiceNum - 1];
  }

  console.log(chalk.red("Invalid choice. Please try again."));
  return await selectCarol(ask);
}

/**
 * Sing-Along Mode: Display lyrics line by line
 */
async function singAlongMode(carol: Carol): Promise<void> {
  if (process.stdout.isTTY) console.clear();
  console.log(chalk.cyan(`\n🎵 Now Singing: "${carol.title}" 🎵\n`));
  console.log(chalk.yellow("═".repeat(50)));
  console.log(chalk.yellow("Sing along with the lyrics!\n"));

  // Show Santa ASCII art occasionally
  if (Math.random() < 0.3) {
    await logWithDelay(chalk.green(santaClaus), 0);
  }

  for (const lyricLine of carol.lyrics) {
    if (lyricLine.line === "") {
      await logWithDelay("", lyricLine.time);
    } else {
      await logWithDelay(
        chalk.whiteBright(`🎶 ${lyricLine.line}`),
        lyricLine.time,
      );
    }
  }

  console.log(chalk.yellow("\n═".repeat(50)));
  console.log(chalk.greenBright("\n✨ Great singing! ✨\n"));
}

/**
 * Karaoke Mode: Interactive fill-in-the-blank
 */
async function karaokeMode(carol: Carol, ask: Ask): Promise<void> {
  if (process.stdout.isTTY) console.clear();
  console.log(chalk.cyan(`\n🎤 Karaoke Mode: "${carol.title}" 🎤\n`));
  console.log(chalk.yellow("═".repeat(50)));
  console.log(chalk.yellow("Fill in the missing words to earn points!\n"));

  let score = 0;
  let totalBlanks = 0;

  for (const lyricLine of carol.lyrics) {
    if (lyricLine.line === "") {
      await logWithDelay("", lyricLine.time);
      continue;
    }

    if (lyricLine.blank) {
      totalBlanks++;
      // Show line with blank
      const lineWithBlank = lyricLine.line.replace(
        new RegExp(lyricLine.blank, "i"),
        chalk.bgYellow.black(" _____ "),
      );
      console.log(chalk.whiteBright(`🎶 ${lineWithBlank}`));

      // Get user input
      const userAnswer = await ask(chalk.green("(Your answer): "));

      // Check answer
      if (userAnswer.toLowerCase() === lyricLine.blank.toLowerCase()) {
        score += 10;
        console.log(chalk.greenBright("✅ Correct! +10 points\n"));
      } else {
        console.log(
          chalk.red(
            `❌ Oops! The word was "${lyricLine.blank}". Keep singing!\n`,
          ),
        );
      }

      await logWithDelay("", 500);
    } else {
      // Regular line, just display it
      await logWithDelay(
        chalk.whiteBright(`🎶 ${lyricLine.line}`),
        lyricLine.time,
      );
    }
  }

  console.log(chalk.yellow("\n═".repeat(50)));
  console.log(
    chalk.greenBright(
      `\n🎁 Your Total Score: ${score}/${totalBlanks * 10} points! 🎁\n`,
    ),
  );

  // Show performance message
  const percentage = totalBlanks > 0 ? (score / (totalBlanks * 10)) * 100 : 0;
  if (percentage === 100) {
    console.log(
      chalk.cyanBright("🌟 Perfect! You're a Christmas carol master! 🌟\n"),
    );
  } else if (percentage >= 70) {
    console.log(chalk.greenBright("🎅 Great job! Santa is impressed! 🎅\n"));
  } else if (percentage >= 40) {
    console.log(chalk.yellow("🎄 Good effort! Keep practicing! 🎄\n"));
  } else {
    console.log(chalk.magenta("❄️ Nice try! Practice makes perfect! ❄️\n"));
  }
}

/**
 * Main karaoke function
 */
export async function runKaraoke(
  input: NodeJS.ReadableStream = process.stdin,
  output: NodeJS.WritableStream = process.stdout,
): Promise<void> {
  const rl = readline.createInterface({ input, output, crlfDelay: Infinity });
  // Keep pasted answers in the queue while previous lyrics are still playing.
  const lines = rl[Symbol.asyncIterator]();
  const ask: Ask = async (question) => {
    output.write(question);
    const result = await lines.next();
    if (result.done) throw new EndOfInput();
    return result.value.trim();
  };
  try {
    for (;;) {
      const choice = await showMainMenu(ask);
      if (choice === "3") {
        console.log(
          chalk.greenBright("\n🎄 Thanks for singing! Merry Christmas! 🎄\n"),
        );
        return;
      }
      if (choice !== "1" && choice !== "2") {
        console.log(chalk.red("Invalid choice. Please try again."));
        continue;
      }
      const carol = await selectCarol(ask);
      if (!carol) continue;
      if (choice === "1") await singAlongMode(carol);
      else await karaokeMode(carol, ask);
      await ask(chalk.cyan("Press Enter to continue..."));
    }
  } catch (error) {
    if (!(error instanceof EndOfInput)) throw error;
  } finally {
    rl.close();
  }
}

/**
 * If this file is run directly, start karaoke
 */
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  runKaraoke().catch((err) => {
    console.error(chalk.red("Karaoke stopped."), err);
    process.exitCode = 1;
  });
}
