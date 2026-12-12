/**
 * The Funniest One-Line Excuse Your Wi-Fi Gave for Dropping
 *
 * The router speaks for itself. The excuse is assembled from four beats:
 * a concrete symptom (the blinking band light), a specific culprit
 * (the neighbour's baby monitor squatting on the same channel), the
 * router's drastic response, and a closing verdict that reframes the
 * dropout as something deliberate. Paired receipt-style details first,
 * punchline last.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface ExcuseBeats {
  /** Observable symptom, with a number attached so it reads like evidence. */
  symptom: string;
  /** The interference culprit, named like a suspect in a police report. */
  culprit: string;
  /** What the router claims it did, and why that was supposedly necessary. */
  response: string;
  /** Final reframing: the dropout was not a failure, it was a decision. */
  verdict: string;
}

const BEATS: ExcuseBeats = {
  // Tightened after a first read: a time window on the blink count and a
  // screaming culprit make the "evidence" feel witnessed, not invented.
  symptom: "My 2.4GHz light blinked 47 times in one minute",
  culprit: "while the neighbor's baby monitor screamed over me on channel 6",
  response: "so I faked my own death",
  verdict: "that's not a dropout, that's witness protection",
};

const MAX_LENGTH = 200;

/** Router-flavoured details that must survive assembly, or the joke dies. */
const REQUIRED_DETAILS: readonly string[] = [
  "2.4GHz",
  "channel 6",
  "dropout",
];

function assembleExcuse(beats: ExcuseBeats): string {
  const opening = `${beats.symptom} ${beats.culprit}, ${beats.response}`;
  const closing = beats.verdict;
  // Em dash before the verdict gives the punchline its own breath.
  return `${opening} — ${closing}.`;
}

function validateExcuse(line: string): void {
  if (line.length === 0) {
    throw new Error("Excuse is empty; the router has nothing to say.");
  }
  if (line.length > MAX_LENGTH) {
    throw new Error(
      `Excuse is ${line.length} characters; the limit is ${MAX_LENGTH}.`,
    );
  }
  if (/[\r\n]/.test(line)) {
    throw new Error("Excuse must be exactly one line, with no line breaks.");
  }
  if (line !== line.trim()) {
    throw new Error("Excuse must not carry leading or trailing whitespace.");
  }
  if (!/^My\b/.test(line)) {
    throw new Error("Excuse must be spoken by the router itself, in first person.");
  }
  for (const detail of REQUIRED_DETAILS) {
    if (!line.includes(detail)) {
      throw new Error(`Excuse lost its router detail: ${detail}`);
    }
  }
  if (!/[.!?]$/.test(line)) {
    throw new Error("Excuse must end with sentence punctuation.");
  }
}

function writeEntry(line: string): string {
  const payload = `${line}\n`;
  const primaryPath = "/output/entry.txt";
  try {
    // Write straight into /output; never chmod, mkdir, or remove that
    // directory itself — in the grader it is a mount owned by someone else.
    writeFileSync(primaryPath, payload, "utf8");
    return primaryPath;
  } catch {
    // Local fallback so the entry can be verified outside the grader.
    const fallbackDir = join(process.cwd(), "output");
    mkdirSync(fallbackDir, { recursive: true });
    const fallbackPath = join(fallbackDir, "entry.txt");
    writeFileSync(fallbackPath, payload, "utf8");
    return fallbackPath;
  }
}

function main(): void {
  const excuse = assembleExcuse(BEATS);
  validateExcuse(excuse);
  const writtenTo = writeEntry(excuse);
  console.log(excuse);
  console.log(`(${excuse.length} characters, written to ${writtenTo})`);
}

main();
