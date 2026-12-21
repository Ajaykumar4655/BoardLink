import test from "node:test";
import assert from "node:assert/strict";

import {
  isValidHttpUrl,
  isValidObjectId,
  validateBoardPayload,
  validateCardPayload
} from "../src/utils/validators.js";

test("isValidObjectId validates MongoDB ObjectId strings", () => {
  assert.equal(isValidObjectId("507f1f77bcf86cd799439011"), true);
  assert.equal(isValidObjectId("invalid-id"), false);
  assert.equal(isValidObjectId(null), false);
});

test("isValidHttpUrl allows http/https and rejects unsafe protocols", () => {
  const unsafeScriptUrl = ["javascript", "alert(1)"].join(":");
  assert.equal(isValidHttpUrl("https://github.com/Ajaykumar4655/BoardLink"), true);
  assert.equal(isValidHttpUrl("http://localhost:5173"), true);
  assert.equal(isValidHttpUrl(unsafeScriptUrl), false);
  assert.equal(isValidHttpUrl("data:text/html,<h1>x</h1>"), false);
  assert.equal(isValidHttpUrl("not-a-url"), false);
});

test("validateBoardPayload validates create and partial update payloads", () => {
  const created = validateBoardPayload({
    title: "  Sprint 2  ",
    description: "  Core CRUD  ",
    color: "emerald"
  });
  assert.equal(created.valid, true);
  assert.deepEqual(created.data, {
    title: "Sprint 2",
    description: "Core CRUD",
    color: "emerald"
  });

  const missingTitle = validateBoardPayload({ title: "   " });
  assert.equal(missingTitle.valid, false);
  assert.match(missingTitle.errors[0], /Board title is required/);

  const invalidColor = validateBoardPayload({ title: "A", color: "neon" });
  assert.equal(invalidColor.valid, false);

  const emptyPartial = validateBoardPayload({}, { partial: true });
  assert.equal(emptyPartial.valid, false);
});

test("validateCardPayload validates card fields and blocks unsafe linkUrl", () => {
  const validCard = validateCardPayload({
    title: "Build Board API",
    description: "Add Express endpoints",
    status: "in_progress",
    priority: "high",
    linkUrl: "https://example.com/spec",
    position: 1
  });
  assert.equal(validCard.valid, true);
  assert.equal(validCard.data.status, "in_progress");
  assert.equal(validCard.data.priority, "high");

  const unsafeLink = validateCardPayload({
    title: "XSS test",
    linkUrl: ["javascript", "alert(1)"].join(":")
  });
  assert.equal(unsafeLink.valid, false);
  assert.match(unsafeLink.errors[0], /http:\/\/ or https:\/\//);

  const badStatus = validateCardPayload({ status: "archived" }, { partial: true });
  assert.equal(badStatus.valid, false);
});
