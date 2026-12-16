import test from "node:test";
import assert from "node:assert/strict";

import {
  add,
  subtract,
  multiply,
  divide
} from "../src/utils/calculate.js";

test("Addition works", () => {
  assert.equal(add(10, 5), 15);
});

test("Subtraction works", () => {
  assert.equal(subtract(10, 5), 5);
});

test("Multiplication works", () => {
  assert.equal(multiply(10, 5), 50);
});

test("Division works", () => {
  assert.equal(divide(10, 5), 2);
});

test("Division by zero throws error", () => {
  assert.throws(
    () => divide(10, 0),
    /Cannot divide by zero/
  );
});