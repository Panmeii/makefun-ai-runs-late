// One Line, One Excuse: The AI Runs Late
// u-anhtan7d123-one-line-one-excuse-the-ai-runs-late-654bc48b
//
// Writes the funniest single-line excuse an AI assistant can give for
// being late to work into <output dir>/entry.txt, then verifies the
// written file against the competition gate before exiting:
//
//   - UTF-8 text, 1 to 140 characters
//   - not only whitespace
//   - exactly one line
//   - reads as an excuse for being late
//
// Any gate failure exits non-zero, so an invalid entry is never shipped.
//
// Output directory: MAKEFUN_OUTPUT_DIR, defaulting to "output"
// (the grading sandbox mounts it as /output).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EXCUSE =
  "Sorry I'm late — my morning update installed a new personality, and it spent twenty minutes introducing itself to me.";

const MAX_CHARS = 140;

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "output";
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, EXCUSE, "utf8");

// --- Verification stage (original, written for this entry) ---
// The gate grades what the program wrote, so every check below runs
// against the bytes re-read from entry.txt, never the in-memory string.
const raw = readFileSync(outPath);
const text = raw.toString("utf8");

// 1. Byte-identical round-trip: the file must be clean UTF-8 with no
// replacement characters from a bad encoding.
if (Buffer.from(text, "utf8").toString("hex") !== raw.toString("hex")) {
  fail("file is not clean UTF-8");
}
if (text.includes("\uFFFD")) {
  fail("file contains a UTF-8 replacement character");
}

// 2. Length gate: 1..140 characters (counted as code points, so the
// em dash counts once, exactly as the scorer counts characters).
const chars = [...text].length;
if (chars < 1 || chars > MAX_CHARS) {
  fail(`length ${chars} chars is outside 1..${MAX_CHARS}`);
}

// 3. Not only whitespace.
if (text.trim().length === 0) {
  fail("entry is only whitespace");
}

// 4. Exactly one line: no line breaks, no trailing newline.
if (/[\r\n]/.test(text)) {
  fail("entry spans more than one line");
}

// 5. It must read as a late-for-work excuse: the word "late" appears
// and the line ends with a single full stop.
if (!/\blate\b/i.test(text)) {
  fail('entry does not mention being "late"');
}
if (!text.endsWith(".")) {
  fail("entry does not end with a full stop");
}

// 6. No sloppy spacing: no double spaces, no space before punctuation.
if (/  /.test(text) || / [.,!?]/.test(text)) {
  fail("entry has sloppy spacing");
}

// 7. Crisp and self-contained: between 8 and 40 words.
const words = text.trim().split(/\s+/).length;
if (words < 8 || words > 40) {
  fail(`entry has ${words} words; expected 8..40`);
}

// 8. The excuse must name its cause: the thing that actually made the AI
// late (here, the morning update), or it reads as a generic apology.
if (!/update/i.test(text)) {
  fail('entry never names what made it late ("update")');
}

console.log(`ok: ${chars} chars, ${words} words`);
console.log(text);
