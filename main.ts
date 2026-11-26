/**
 * Office Joke Open — entry runner.
 *
 * Reads the single-line office joke from entry.txt, validates it against
 * the bounty rules (exactly one non-blank line, 1-200 characters), copies
 * it to /output/entry.txt, and prints it to stdout.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 200;
const OUTPUT_DIR = "/output";

async function loadJoke(entryPath: string): Promise<string> {
  const raw = await readFile(entryPath, "utf-8");
  const nonBlank = raw.split(/\r?\n/).filter((line) => line.trim() !== "");
  if (nonBlank.length === 0) {
    throw new Error("entry.txt is empty: expected exactly one joke line");
  }
  if (nonBlank.length > 1) {
    throw new Error(
      `entry.txt must hold a single joke line, but has ${nonBlank.length} non-blank lines`,
    );
  }
  return nonBlank[0].trim();
}

function checkJoke(joke: string): void {
  if (joke.length === 0) {
    throw new Error("joke is blank after trimming");
  }
  if (joke.length > MAX_CHARS) {
    throw new Error(
      `joke is ${joke.length} characters, over the ${MAX_CHARS}-character limit`,
    );
  }
  if (joke.includes("\n") || joke.includes("\r")) {
    throw new Error("joke must be a single line");
  }
}

async function run(): Promise<void> {
  const here = dirname(fileURLToPath(import.meta.url));
  const joke = await loadJoke(join(here, "entry.txt"));
  checkJoke(joke);
  await mkdir(OUTPUT_DIR, { recursive: true });
  await writeFile(join(OUTPUT_DIR, "entry.txt"), joke + "\n", "utf-8");
  console.log(joke);
  console.error(`ok: ${joke.length}/${MAX_CHARS} characters written to /output/entry.txt`);
}

run().catch((err: unknown) => {
  console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
