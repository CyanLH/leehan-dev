import assert from "node:assert/strict";
import { test } from "node:test";
import { nearestService } from "../components/ridge/rail.ts";

const cards = [18, 354, 675, 1011];

test("the first card includes the rail padding and elastic overscroll", () => {
  assert.deepEqual(nearestService(cards, 945, -3), { nearest: 0, distance: 3 });
});
test("the closest unequal-width card wins even at fractional offsets", () => {
  assert.deepEqual(nearestService(cards, 945, 656.5), {
    nearest: 2,
    distance: 0.5,
  });
});
test("the last card aligns to the end of the scrollable area", () => {
  assert.deepEqual(nearestService(cards, 945, 945), {
    nearest: 3,
    distance: 0,
  });
});
