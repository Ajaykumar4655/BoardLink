import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

import { createApp } from "../src/app.js";

const startTestServer = () => {
  const app = createApp({
    NODE_ENV: "test",
    CLIENT_URL: "http://localhost:5173"
  });

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
};

test("GET /api/health returns OK status and security headers", async () => {
  const { server, baseUrl } = await startTestServer();

  try {
    const response = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: "http://localhost:5173" }
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.project, "BoardLink");
    assert.equal(body.status, "OK");
    assert.equal(
      response.headers.get("access-control-allow-origin"),
      "http://localhost:5173"
    );
    assert.equal(
      response.headers.get("access-control-allow-credentials"),
      "true"
    );
    assert.equal(
      response.headers.get("x-content-type-options"),
      "nosniff"
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Disallowed CORS origin returns 403", async () => {
  const { server, baseUrl } = await startTestServer();

  try {
    const response = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: "https://unauthorized.example.com" }
    });
    const body = await response.json();

    assert.equal(response.status, 403);
    assert.equal(body.success, false);
    assert.match(body.message, /CORS origin not allowed/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Unknown route returns 404 JSON error", async () => {
  const { server, baseUrl } = await startTestServer();

  try {
    const response = await fetch(`${baseUrl}/api/non-existent`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.match(body.message, /Route not found/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
