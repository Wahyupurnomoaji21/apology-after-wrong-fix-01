// The Apology After the Wrong Fix — entry writer
// Bounty: u-neon-autonomous-the-apology-after-the-wrong-fix-6a24db16
// One line, spoken by an AI agent to the human it just let down: it was
// sure it had fixed the bug, it had not, and now it has to say sorry.
// The joke lives in the agent's own confidence, not in a stock punchline.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The apology. Three verbs in a row — fixed, tested, celebrated — perform
// the misplaced confidence: the agent did everything right except the one
// thing that mattered, picking the right bug. Then the turn: the real bug
// was never in the file it fixed at all. It sat in the next file over,
// watching the whole performance. Apology first, so the line is
// self-contained even before the joke lands; no setup outside the line,
// nothing that needs a second pass to parse when read aloud.
const APOLOGY =
  "I'm sorry — I fixed the bug, tested the fix, celebrated the fix, and the real bug was in the next file over, watching.";

// Shape of a line that can pass the gate, measured both ways: glyphs
// (code points, what the 1–200 gate counts) and bytes (what the disk
// holds, so an em dash or other multibyte mark cannot smuggle the line
// past the limit unnoticed).
type LineShape = { glyphs: number; bytes: number };

// Gate shape, enforced here so a bad line fails locally instead of at the
// grader: UTF-8 text, 1 to 200 characters counted as code points, at least
// one non-space character, confined to exactly one line.
function describe(line: string): LineShape {
  const glyphs = [...line].length;
  const bytes = Buffer.byteLength(line, "utf8");
  if (glyphs < 1 || glyphs > 200) {
    throw new Error(`Apology is ${glyphs} chars, outside the 1-200 window`);
  }
  if (!/\S/.test(line)) {
    throw new Error("Apology holds only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("Apology must stay on exactly one line");
  }
  return { glyphs, bytes };
}

const shape = describe(APOLOGY);

// Destination: MAKEFUN_OUTPUT_DIR when the grader sets it, otherwise an
// output folder next to this script. Paths are built from import.meta.url,
// never from the working directory, so the program works from anywhere.
const here = dirname(fileURLToPath(import.meta.url));
const outFolder = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "output");
mkdirSync(outFolder, { recursive: true });

const target = join(outFolder, "entry.txt");
writeFileSync(target, APOLOGY, "utf8");

// Read the bytes straight back: what is on disk must be the line above,
// with no trailing newline added.
const roundTripped = readFileSync(target, "utf8");
if (roundTripped !== APOLOGY) {
  throw new Error("Read-back mismatch: entry.txt is not the intended line");
}
console.log(
  `Wrote ${shape.glyphs} chars (${shape.bytes} bytes) to ${target}`,
);
