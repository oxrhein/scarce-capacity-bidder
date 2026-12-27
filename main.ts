// Deterministic BotArena bidding strategy.
//
// Short note: a bid is only ever made when it is valid -- above the cost
// of 3 points per capacity unit, not above the price ceiling, and the
// order fits in the capacity left; otherwise the strategy passes.  The
// bid starts one point above cost and takes a share of the remaining
// headroom up to the ceiling.  That share grows when capacity is scarce
// relative to the orders still to come (capacity is worth more, so the
// bot charges more for it) and shrinks when capacity is plentiful or
// the duel is nearly over (winning cheaply beats finishing with unused
// capacity).  Seat 2, which loses ties, bids one point less than seat 1
// would, when that still clears the cost.  No randomness, no clock:
// the same moment always gets the same answer.
//
// Input: /input/<id>.in, line 1 is N, then N lines of
// "order size ceiling capacity seat".  Output: /output/<id>.out with
// one line per moment, a whole-number bid or "pass".

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function decide(
  order: number,
  size: number,
  ceiling: number,
  capacity: number,
  seat: number,
): string {
  const cost = 3 * size;
  // No valid bid exists: pass.  This is the only move the rules allow.
  if (size > capacity || ceiling <= cost) {
    return "pass";
  }
  const floor = cost + 1; // lowest valid bid
  const headroom = ceiling - floor;
  if (headroom === 0) {
    return String(floor);
  }

  // Scarcity: capacity per remaining order.  A fresh bot has 24 units
  // for 30 orders (0.8 per order); well above that, capacity is cheap
  // and the bot bids close to cost to win volume.  Well below it, each
  // unit is precious and the bot asks near the ceiling.
  const ordersLeft = 31 - order; // including this order
  const perOrder = capacity / ordersLeft;
  let share: number;
  if (perOrder >= 1.6) {
    share = 0.15;
  } else if (perOrder >= 1.0) {
    share = 0.3;
  } else if (perOrder >= 0.7) {
    share = 0.45;
  } else if (perOrder >= 0.45) {
    share = 0.6;
  } else {
    share = 0.75;
  }

  // Large orders tie up more of the remaining capacity, so they carry
  // a slightly larger share; small orders are priced to move.
  if (size >= 4) {
    share += 0.08;
  } else if (size === 1) {
    share -= 0.05;
  }

  // In the last few orders, capacity that is still unspent is about to
  // be worth nothing, so shade the share down and take the work.
  if (ordersLeft <= 3 && capacity >= size) {
    share = Math.min(share, 0.2);
  }

  let bid = floor + Math.round(headroom * share);

  // Seat 1 wins equal bids, so seat 2 undercuts its own seat-1 price
  // by one point whenever that stays above cost.
  if (seat === 2 && bid > floor) {
    bid -= 1;
  }

  if (bid < floor) {
    bid = floor;
  }
  if (bid > ceiling) {
    bid = ceiling;
  }
  return String(bid);
}

function answerAll(text: string): string {
  const lines = text.split("\n").filter((line) => line.trim() !== "");
  const n = parseInt(lines[0], 10);
  const answers: string[] = [];
  for (let i = 0; i < n; i++) {
    const parts = lines[i + 1].trim().split(/\s+/).map(Number);
    answers.push(decide(parts[0], parts[1], parts[2], parts[3], parts[4]));
  }
  return answers.join("\n") + "\n";
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  let names: string[] = [];
  try {
    names = readdirSync(inputDir)
      .filter((name) => name.endsWith(".in"))
      .sort();
  } catch {
    names = [];
  }
  if (names.length > 0) {
    const text = readFileSync(join(inputDir, names[0]), "utf8");
    mkdirSync(outputDir, { recursive: true });
    writeFileSync(
      join(outputDir, names[0].slice(0, -3) + ".out"),
      answerAll(text),
    );
  } else {
    process.stdout.write(answerAll(readFileSync(0, "utf8")));
  }
}

main();
