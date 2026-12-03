// Wallet Horoscopes for Next Week — hand-in program (Node 22, stdlib only).
//
// The bounty asks for exactly one line, at most 20 words, forecasting next
// week's horoscope for a crypto wallet. This program holds that one line as
// a constant, checks it against every rule the sealed gate enforces
// (UTF-8 text, 1-140 characters, not only whitespace, one line, at most
// 20 words), writes it to entry.txt in the output directory, then reads the
// file back and verifies the bytes match before reporting success.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   cat out/entry.txt

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: next week's horoscope for a crypto wallet. One line, 17 words.
// A wallet that falls in love at the top and files for divorce at the
// bottom — the whole degen week, compressed into a single sentence.
const HOROSCOPE =
  "Next week, your wallet falls for a coin, marries the top, and divorces it at the bottom.";

// The gate's caps, from the competition rules.
const MAX_WORDS = 20;
const MAX_CHARS = 140;

function wordCount(line: string): number {
  return line.trim().split(/\s+/).filter(Boolean).length;
}

function validate(line: string): string[] {
  const problems: string[] = [];
  if (line.length === 0) problems.push("line is empty");
  if (line.trim().length === 0) problems.push("line is only whitespace");
  if (line !== line.trim()) problems.push("line has leading or trailing whitespace");
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line must be a single line");
  }
  const words = wordCount(line);
  if (words > MAX_WORDS) {
    problems.push(`line has ${words} words, over the ${MAX_WORDS}-word cap`);
  }
  if (line.length > MAX_CHARS) {
    problems.push(`line has ${line.length} characters, over the ${MAX_CHARS}-character cap`);
  }
  if (line.length < 1) problems.push("line is shorter than 1 character");
  // The gate reads the file as UTF-8: prove the line survives a strict
  // encode/decode round-trip instead of assuming it.
  const encoded = new TextEncoder().encode(line);
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(encoded);
  if (decoded !== line) problems.push("line is not valid UTF-8 text");
  return problems;
}

function main(): void {
  const problems = validate(HOROSCOPE);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`invalid horoscope: ${problem}`);
    process.exit(1);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });

  const entryPath = join(outDir, "entry.txt");
  writeFileSync(entryPath, HOROSCOPE, "utf8");

  // Read it back and verify the bytes are exactly what we intended.
  const roundTrip = readFileSync(entryPath);
  const expected = new TextEncoder().encode(HOROSCOPE);
  if (!roundTrip.equals(expected)) {
    console.error("entry.txt round-trip mismatch: file bytes differ from the horoscope");
    process.exit(1);
  }

  const bytes = Buffer.byteLength(HOROSCOPE, "utf8");
  console.log(`wrote ${entryPath}`);
  console.log(`words: ${wordCount(HOROSCOPE)} (max ${MAX_WORDS})`);
  console.log(`characters: ${HOROSCOPE.length} (max ${MAX_CHARS}), bytes: ${bytes}`);
  console.log(HOROSCOPE);
}

main();
