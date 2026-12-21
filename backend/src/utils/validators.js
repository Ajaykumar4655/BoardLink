import mongoose from "mongoose";
import { BOARD_COLORS } from "../models/Board.js";
import { CARD_PRIORITIES, CARD_STATUSES } from "../models/Card.js";

const VALID_BOARD_COLORS = new Set(BOARD_COLORS);
const VALID_CARD_STATUSES = new Set(CARD_STATUSES);
const VALID_CARD_PRIORITIES = new Set(CARD_PRIORITIES);

/**
 * Checks whether a value is a valid MongoDB ObjectId string.
 * @param {unknown} id
 * @returns {boolean}
 */
export const isValidObjectId = (id) =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

/**
 * Checks whether a value is an allowed http:// or https:// URL.
 * Blocks unsafe schemes such as javascript: or data:.
 * @param {unknown} value
 * @returns {boolean}
 */
export const isValidHttpUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    return false;
  }

  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Validates and sanitizes a Board create/update payload.
 * @param {unknown} body
 * @param {{ partial?: boolean }} [options]
 * @returns {{ valid: boolean, errors: string[], data: Record<string, unknown> }}
 */
export const validateBoardPayload = (body, { partial = false } = {}) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, errors: ["Request body must be a JSON object"], data: {} };
  }

  const errors = [];
  const data = {};

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      errors.push("Board title is required");
    } else if (body.title.trim().length > 100) {
      errors.push("Board title cannot exceed 100 characters");
    } else {
      data.title = body.title.trim();
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string") {
      errors.push("Board description must be a string");
    } else if (body.description.trim().length > 500) {
      errors.push("Board description cannot exceed 500 characters");
    } else {
      data.description = body.description.trim();
    }
  }

  if (body.color !== undefined) {
    if (typeof body.color !== "string" || !VALID_BOARD_COLORS.has(body.color)) {
      errors.push(`Board color must be one of: ${BOARD_COLORS.join(", ")}`);
    } else {
      data.color = body.color;
    }
  }

  if (partial && errors.length === 0 && Object.keys(data).length === 0) {
    errors.push("Provide at least one field to update");
  }

  return { valid: errors.length === 0, errors, data };
};

/**
 * Validates and sanitizes a Card create/update payload.
 * @param {unknown} body
 * @param {{ partial?: boolean }} [options]
 * @returns {{ valid: boolean, errors: string[], data: Record<string, unknown> }}
 */
export const validateCardPayload = (body, { partial = false } = {}) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, errors: ["Request body must be a JSON object"], data: {} };
  }

  const errors = [];
  const data = {};

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      errors.push("Card title is required");
    } else if (body.title.trim().length > 140) {
      errors.push("Card title cannot exceed 140 characters");
    } else {
      data.title = body.title.trim();
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string") {
      errors.push("Card description must be a string");
    } else if (body.description.trim().length > 1000) {
      errors.push("Card description cannot exceed 1000 characters");
    } else {
      data.description = body.description.trim();
    }
  }

  if (body.status !== undefined) {
    if (typeof body.status !== "string" || !VALID_CARD_STATUSES.has(body.status)) {
      errors.push(`Card status must be one of: ${CARD_STATUSES.join(", ")}`);
    } else {
      data.status = body.status;
    }
  }

  if (body.priority !== undefined) {
    if (typeof body.priority !== "string" || !VALID_CARD_PRIORITIES.has(body.priority)) {
      errors.push(`Card priority must be one of: ${CARD_PRIORITIES.join(", ")}`);
    } else {
      data.priority = body.priority;
    }
  }

  if (body.linkUrl !== undefined) {
    if (typeof body.linkUrl !== "string") {
      errors.push("Link URL must be a string");
    } else {
      const trimmedUrl = body.linkUrl.trim();
      if (trimmedUrl.length > 500) {
        errors.push("Link URL cannot exceed 500 characters");
      } else if (trimmedUrl && !isValidHttpUrl(trimmedUrl)) {
        errors.push("Link URL must be a valid http:// or https:// URL");
      } else {
        data.linkUrl = trimmedUrl;
      }
    }
  }

  if (body.position !== undefined) {
    if (typeof body.position !== "number" || !Number.isFinite(body.position) || body.position < 0) {
      errors.push("Card position must be a non-negative number");
    } else {
      data.position = body.position;
    }
  }

  if (partial && errors.length === 0 && Object.keys(data).length === 0) {
    errors.push("Provide at least one field to update");
  }

  return { valid: errors.length === 0, errors, data };
};
