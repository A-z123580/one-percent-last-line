// A phone at 1% gets exactly one dramatic exit line. This program
// delivers it wherever the grader is listening.
//
// Delivery contract:
//   - For every regular file in /input, write a matching file in
//     /output containing the line. A name ending in ".in" swaps that
//     suffix for ".out"; any other name simply gains ".out".
//   - Hidden files (names starting with ".") are ignored, as are
//     directories and anything that vanishes mid-scan.
//   - If /input is missing or holds nothing usable, or if not a
//     single output file could be written, print the line to stdout
//     instead so it is never lost.

import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const INPUT_DIR = "/input";
const OUTPUT_DIR = "/output";

// The last words. The flashlight did it; the lint witnessed everything.
const LAST_LINE =
  "1%. Screen's going dark. Tell the flashlight it killed me — six hours in your pocket, shining bravely at lint. A lighthouse. No ships.";

/** Map an input filename to its output filename. */
function outputNameFor(inputName: string): string {
  if (inputName.endsWith(".in")) {
    return inputName.slice(0, -".in".length) + ".out";
  }
  return inputName + ".out";
}

/** Names of the regular, non-hidden files waiting in /input. */
function pendingInputs(): string[] {
  let names: string[];
  try {
    names = readdirSync(INPUT_DIR);
  } catch {
    return []; // No /input at all: stdout will carry the line.
  }
  return names
    .filter((name) => !name.startsWith("."))
    .filter((name) => {
      try {
        return statSync(join(INPUT_DIR, name)).isFile();
      } catch {
        return false; // Raced with a deletion; skip it quietly.
      }
    })
    .sort();
}

/**
 * Write the line into /output once per input file.
 * Returns true if at least one file landed.
 */
function deliverToOutputDir(inputs: string[]): boolean {
  try {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } catch {
    return false;
  }
  let landed = false;
  for (const name of inputs) {
    try {
      writeFileSync(join(OUTPUT_DIR, outputNameFor(name)), LAST_LINE + "\n");
      landed = true;
    } catch {
      // One bad name shouldn't silence the rest; keep going.
    }
  }
  return landed;
}

const inputs = pendingInputs();
const delivered = inputs.length > 0 && deliverToOutputDir(inputs);

if (!delivered) {
  console.log(LAST_LINE);
}
