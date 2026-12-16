import test from "node:test";
import assert from "node:assert/strict";

import {
  parseAllowedOrigins,
  validateEnv
} from "../src/utils/validateEnv.js";

test("Valid environment configuration passes", () => {
  assert.equal(
    validateEnv({
      NODE_ENV: "development",
      PORT: "5000",
      MONGO_URI: "mongodb://localhost:27017/boardlink",
      CLIENT_URL: "http://localhost:5173"
    }),
    true
  );
});

test("Valid mongodb+srv URI and multiple CLIENT_URLs pass", () => {
  assert.equal(
    validateEnv({
      NODE_ENV: "production",
      PORT: "8080",
      MONGO_URI: "mongodb+srv://cluster.example.net/boardlink",
      CLIENT_URL: "http://localhost:5173/, https://boardlink.example.com"
    }),
    true
  );
});

test("parseAllowedOrigins trims spaces and trailing slashes", () => {
  assert.deepEqual(
    parseAllowedOrigins(" http://localhost:5173/ , https://app.boardlink.dev/ "),
    ["http://localhost:5173", "https://app.boardlink.dev"]
  );
  assert.deepEqual(parseAllowedOrigins(undefined), []);
});

test("Missing MongoDB URI fails", () => {
  assert.throws(
    () =>
      validateEnv({
        CLIENT_URL: "http://localhost:5173"
      }),
    /MONGO_URI/
  );
});

test("Invalid MongoDB URI scheme fails", () => {
  assert.throws(
    () =>
      validateEnv({
        MONGO_URI: "http://localhost:27017/boardlink",
        CLIENT_URL: "http://localhost:5173"
      }),
    /Invalid MONGO_URI/
  );
});

test("Missing client URL fails", () => {
  assert.throws(
    () =>
      validateEnv({
        MONGO_URI: "mongodb://localhost:27017/boardlink"
      }),
    /CLIENT_URL/
  );
});

test("Invalid client URL fails", () => {
  assert.throws(
    () =>
      validateEnv({
        MONGO_URI: "mongodb://localhost:27017/boardlink",
        CLIENT_URL: "not-a-valid-url"
      }),
    /Invalid CLIENT_URL/
  );
});

test("Invalid PORT fails", () => {
  assert.throws(
    () =>
      validateEnv({
        MONGO_URI: "mongodb://localhost:27017/boardlink",
        CLIENT_URL: "http://localhost:5173",
        PORT: "99999"
      }),
    /Invalid PORT/
  );
});

test("Invalid NODE_ENV fails", () => {
  assert.throws(
    () =>
      validateEnv({
        MONGO_URI: "mongodb://localhost:27017/boardlink",
        CLIENT_URL: "http://localhost:5173",
        NODE_ENV: "staging"
      }),
    /Invalid NODE_ENV/
  );
});
