// Quote the Launch — make.fun program/v1 entry (Node 22, standard library only).
//
// The entry is the X post itself. This program does one thing: hand POST.json
// from the repository to the grader's output directory, byte for byte, so the
// gate can read the post's address from /output/POST.json. Nothing this
// program writes about the post is scored; the house reads the post itself.
//
// Paths resolve from this file's own directory, never from the working
// directory, so the program behaves identically no matter where it is run
// from. No network, no wall clock, no files outside the repository: two runs
// on the same POST.json write the same bytes.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const REPO_DIR = import.meta.dirname;
const SOURCE = join(REPO_DIR, "POST.json");
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const TARGET = join(OUTPUT_DIR, "POST.json");

// Read and parse first, so a missing or malformed POST.json fails loudly
// before anything is written. The copy below then moves the exact bytes.
const raw = readFileSync(SOURCE, "utf8");
const post = JSON.parse(raw) as unknown;
if (typeof post !== "object" || post === null || typeof (post as { url?: unknown }).url !== "string") {
  console.error("POST.json must be a JSON object with a string url");
  process.exit(1);
}

// The address must at least look like a post link: an https URL carrying a
// /status/ path. The starter placeholder passes this loose shape so the
// program stays runnable before the real post exists; the gate itself is
// what refuses a placeholder address at submit time.
const url = (post as { url: string }).url;
if (!url.startsWith("https://") || !url.includes("/status/")) {
  console.error(`POST.json url is not a post address: ${url}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(SOURCE, TARGET);
