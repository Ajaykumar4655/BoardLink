import { getApiBaseUrl } from "../config/env.js";

const requestJson = async (path, options = {}) => {
  const baseUrl = getApiBaseUrl();
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    ...options
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || `Request failed (${response.status})`);
  }

  return payload;
};

export const fetchHealth = (signal) =>
  requestJson("/health", { method: "GET", signal });

export const fetchBoards = (signal) =>
  requestJson("/boards", { method: "GET", signal });

export const fetchBoard = (boardId, signal) =>
  requestJson(`/boards/${encodeURIComponent(boardId)}`, { method: "GET", signal });

export const createBoard = (data) =>
  requestJson("/boards", {
    method: "POST",
    body: JSON.stringify(data)
  });

export const deleteBoard = (boardId) =>
  requestJson(`/boards/${encodeURIComponent(boardId)}`, {
    method: "DELETE"
  });

export const createCard = (boardId, data) =>
  requestJson(`/boards/${encodeURIComponent(boardId)}/cards`, {
    method: "POST",
    body: JSON.stringify(data)
  });

export const updateCard = (cardId, data) =>
  requestJson(`/cards/${encodeURIComponent(cardId)}`, {
    method: "PATCH",
    body: JSON.stringify(data)
  });

export const deleteCard = (cardId) =>
  requestJson(`/cards/${encodeURIComponent(cardId)}`, {
    method: "DELETE"
  });
