import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

import Board from "../src/models/Board.js";
import Card from "../src/models/Card.js";
import { createApp } from "../src/app.js";

const VALID_BOARD_ID = "507f1f77bcf86cd799439011";
const VALID_CARD_ID = "507f1f77bcf86cd799439022";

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

test("GET /api/boards returns boards with card counts", async (t) => {
  t.mock.method(Board, "find", () => ({
    sort: () => ({
      lean: async () => [
        { _id: VALID_BOARD_ID, title: "Sprint 2", description: "", color: "blue" }
      ]
    })
  }));
  t.mock.method(Card, "aggregate", async () => [
    { _id: VALID_BOARD_ID, count: 3 }
  ]);

  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/boards`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.length, 1);
    assert.equal(body.data[0].cardCount, 3);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("POST /api/boards validates payload and creates board", async (t) => {
  t.mock.method(Board, "create", async (payload) => ({
    toObject: () => ({ _id: VALID_BOARD_ID, ...payload })
  }));

  const { server, baseUrl } = await startTestServer();
  try {
    const badRes = await fetch(`${baseUrl}/api/boards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "" })
    });
    assert.equal(badRes.status, 400);

    const okRes = await fetch(`${baseUrl}/api/boards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Product Roadmap", color: "indigo" })
    });
    const okBody = await okRes.json();

    assert.equal(okRes.status, 201);
    assert.equal(okBody.success, true);
    assert.equal(okBody.data.title, "Product Roadmap");
    assert.equal(okBody.data.cardCount, 0);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("GET /api/boards/:id validates ObjectId and returns board with cards", async (t) => {
  t.mock.method(Board, "findById", (id) => ({
    lean: async () =>
      id === VALID_BOARD_ID
        ? { _id: VALID_BOARD_ID, title: "Roadmap", color: "blue" }
        : null
  }));
  t.mock.method(Card, "find", () => ({
    sort: () => ({
      lean: async () => [
        { _id: VALID_CARD_ID, boardId: VALID_BOARD_ID, title: "Task 1", status: "todo" }
      ]
    })
  }));

  const { server, baseUrl } = await startTestServer();
  try {
    const invalidRes = await fetch(`${baseUrl}/api/boards/bad-id`);
    assert.equal(invalidRes.status, 400);

    const missingRes = await fetch(`${baseUrl}/api/boards/507f1f77bcf86cd799439099`);
    assert.equal(missingRes.status, 404);

    const okRes = await fetch(`${baseUrl}/api/boards/${VALID_BOARD_ID}`);
    const okBody = await okRes.json();
    assert.equal(okRes.status, 200);
    assert.equal(okBody.data.cards.length, 1);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("DELETE /api/boards/:id deletes board and cascades card deletion", async (t) => {
  let deletedFilter = null;
  t.mock.method(Board, "findByIdAndDelete", () => ({
    lean: async () => ({ _id: VALID_BOARD_ID, title: "Old Board" })
  }));
  t.mock.method(Card, "deleteMany", async (filter) => {
    deletedFilter = filter;
    return { deletedCount: 2 };
  });

  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/boards/${VALID_BOARD_ID}`, {
      method: "DELETE"
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.deepEqual(deletedFilter, { boardId: VALID_BOARD_ID });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Card endpoints create, update, and delete cards with validation", async (t) => {
  t.mock.method(Board, "exists", async () => ({ _id: VALID_BOARD_ID }));
  t.mock.method(Card, "create", async (payload) => ({
    _id: VALID_CARD_ID,
    ...payload
  }));
  t.mock.method(Card, "findByIdAndUpdate", (_id, update) => ({
    lean: async () => ({
      _id: VALID_CARD_ID,
      boardId: VALID_BOARD_ID,
      title: "Setup API",
      ...update.$set
    })
  }));
  t.mock.method(Card, "findByIdAndDelete", (id) => ({
    lean: async () => (id === VALID_CARD_ID ? { _id: VALID_CARD_ID } : null)
  }));

  const { server, baseUrl } = await startTestServer();
  try {
    const badCardRes = await fetch(
      `${baseUrl}/api/boards/${VALID_BOARD_ID}/cards`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Bad Link",
          linkUrl: ["javascript", "alert(1)"].join(":")
        })
      }
    );
    assert.equal(badCardRes.status, 400);

    const createRes = await fetch(
      `${baseUrl}/api/boards/${VALID_BOARD_ID}/cards`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Setup API",
          priority: "high",
          linkUrl: "https://github.com/Ajaykumar4655/BoardLink"
        })
      }
    );
    const createBody = await createRes.json();
    assert.equal(createRes.status, 201);
    assert.equal(createBody.data.title, "Setup API");

    const patchRes = await fetch(`${baseUrl}/api/cards/${VALID_CARD_ID}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" })
    });
    const patchBody = await patchRes.json();
    assert.equal(patchRes.status, 200);
    assert.equal(patchBody.data.status, "done");

    const delMissing = await fetch(
      `${baseUrl}/api/cards/507f1f77bcf86cd799439099`,
      { method: "DELETE" }
    );
    assert.equal(delMissing.status, 404);

    const delOk = await fetch(`${baseUrl}/api/cards/${VALID_CARD_ID}`, {
      method: "DELETE"
    });
    assert.equal(delOk.status, 200);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
