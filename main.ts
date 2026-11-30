import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry is a 5-line structured recipe; each array element is one line.
const LINES: string[] = [
  // 1. Title: names the dish and its defining choice (strong flour).
  "STRONG-FLOUR DONUTS",
  // 2. Ingredients: the full 1 kg high-protein flour batch.
  "INGREDIENTS: 1000g high-protein flour (13%), 16g instant yeast, 90g sugar, 10g salt, 4 eggs (200g), 480ml milk, 90g butter, 1 tsp vanilla.",
  // 3. Method: tangzhong, kneading, rising/proofing, frying.
  "METHOD: 1) Tangzhong: whisk 50g of the flour in 250ml of the milk, cook 2 min to a paste, cool 10 min — keeps them soft for two days. 2) Mix paste with all remaining ingredients except butter. Knead 8 min; knead in butter 5 min, to a windowpane — strong flour needs full gluten work. 3) Rise covered at 26C, 60 min, doubled. Roll 1.5cm thick, cut 8cm rings, proof 35 min at 26C on parchment, until a pressed dent springs back halfway. 4) Fry at 175C, 90 sec a side, deep golden; drain on a rack.",
  // 4. Toppings: two finishes for the fried rings.
  "TOPPINGS: 1) Vanilla glaze: 200g icing sugar, 3 Tbsp milk, 1 tsp vanilla; dip warm. 2) Cinnamon sugar: 150g sugar, 2 tsp cinnamon; toss hot.",
  // 5. Tips: troubleshooting and storage.
  "TIPS: 1) Greasy means cool oil: hold 175C, fry 3 at a time. 2) Trust the dent test, not the clock — under-proofed rings fry dense. 3) Seal only once cool; revive leftovers with 10 sec in the microwave.",
];

const MAX_CODE_POINTS = 1000; // bounty limit, counted in Unicode code points
const EXPECTED_LINES = 5;

// Count code points, not UTF-16 units (em dashes etc. count as one).
const codePoints = (s: string): number => Array.from(s).length;

// Structure guard: exactly 5 non-blank lines, none hiding an extra newline.
if (LINES.length !== EXPECTED_LINES) {
  throw new Error(`expected ${EXPECTED_LINES} lines, got ${LINES.length}`);
}
LINES.forEach((line, i) => {
  if (line.trim().length === 0) throw new Error(`line ${i + 1} is blank`);
  if (/[\r\n]/.test(line)) throw new Error(`line ${i + 1} contains a line break`);
});

const entry = LINES.join("\n");
const fileText = entry + "\n"; // exactly one trailing newline
const entryLen = codePoints(entry);
const fileLen = codePoints(fileText);

// Spec guards: valid UTF-8 (no lone surrogates), not whitespace-only, 1..1000 code points.
if (!entry.isWellFormed()) throw new Error("entry contains lone surrogates (not valid UTF-8)");
if (entry.trim().length === 0) throw new Error("entry is empty or whitespace-only");
if (entryLen < 1 || entryLen > MAX_CODE_POINTS) {
  throw new Error(`entry length ${entryLen} out of range 1..${MAX_CODE_POINTS}`);
}
if (fileLen > MAX_CODE_POINTS) {
  throw new Error(`file length ${fileLen} exceeds ${MAX_CODE_POINTS}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outPath = join(outDir, "entry.txt");
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, fileText, "utf8");
console.log(`wrote ${fileLen} code points to ${outPath}`);
