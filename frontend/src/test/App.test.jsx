import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

import App from "../App.jsx";
import { getApiBaseUrl } from "../config/env.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const jsonResponse = (data, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data
});

describe("getApiBaseUrl", () => {
  it("falls back to default local API URL when VITE_API_URL is missing", () => {
    expect(getApiBaseUrl({})).toBe("http://localhost:5000/api");
  });

  it("trims whitespace and trailing slashes from VITE_API_URL", () => {
    expect(
      getApiBaseUrl({ VITE_API_URL: " https://api.boardlink.dev/api/ " })
    ).toBe("https://api.boardlink.dev/api");
  });
});

describe("App BoardLink workspace", () => {
  it("loads boards, displays progress, filters cards, and renders safe links", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((url) => {
      if (url.endsWith("/health")) {
        return Promise.resolve(jsonResponse({ status: "OK" }));
      }
      if (url.endsWith("/boards")) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            data: [
              {
                _id: "b1",
                title: "Sprint 2",
                description: "Core board features",
                color: "indigo",
                cardCount: 2
              }
            ]
          })
        );
      }
      if (url.endsWith("/boards/b1")) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            data: {
              _id: "b1",
              title: "Sprint 2",
              cards: [
                {
                  _id: "c1",
                  boardId: "b1",
                  title: "Design schema",
                  description: "Mongoose models",
                  status: "done",
                  priority: "high",
                  linkUrl: "https://example.com/docs"
                },
                {
                  _id: "c2",
                  boardId: "b1",
                  title: "Polish UI animations",
                  description: "Lightweight transitions",
                  status: "todo",
                  priority: "low",
                  linkUrl: ""
                }
              ]
            }
          })
        );
      }
      return Promise.resolve(jsonResponse({ success: false }, 404));
    });

    render(<App />);

    expect(screen.getByText("BoardLink")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("API: online")).toBeInTheDocument();
      expect(screen.getByText("Design schema")).toBeInTheDocument();
      expect(screen.getByText("50%")).toBeInTheDocument();
    });

    expect(screen.getByText("https://example.com/docs").closest("a")).toHaveAttribute(
      "href",
      "https://example.com/docs"
    );

    fireEvent.change(screen.getByLabelText("Search cards"), {
      target: { value: "Polish" }
    });
    expect(screen.queryByText("Design schema")).not.toBeInTheDocument();
    expect(screen.getByText("Polish UI animations")).toBeInTheDocument();
  });

  it("creates a card, moves workflow stage via quick button, and supports inline edit", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((url, options = {}) => {
      if (url.endsWith("/health")) {
        return Promise.resolve(jsonResponse({ status: "OK" }));
      }
      if (url.endsWith("/boards") && (!options.method || options.method === "GET")) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            data: [{ _id: "b1", title: "Main Board", color: "blue", cardCount: 0 }]
          })
        );
      }
      if (url.endsWith("/boards/b1")) {
        return Promise.resolve(
          jsonResponse({
            success: true,
            data: { _id: "b1", title: "Main Board", cards: [] }
          })
        );
      }
      if (url.endsWith("/boards/b1/cards") && options.method === "POST") {
        const body = JSON.parse(options.body);
        return Promise.resolve(
          jsonResponse(
            {
              success: true,
              data: { _id: "c2", boardId: "b1", ...body }
            },
            201
          )
        );
      }
      if (url.endsWith("/cards/c2") && options.method === "PATCH") {
        const body = JSON.parse(options.body);
        return Promise.resolve(
          jsonResponse({
            success: true,
            data: {
              _id: "c2",
              boardId: "b1",
              title: body.title || "Implement auth",
              priority: body.priority || "medium",
              status: body.status || "in_progress"
            }
          })
        );
      }
      return Promise.resolve(jsonResponse({ success: false }, 404));
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText("New task or card title...")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText("New task or card title..."), {
      target: { value: "Implement auth" }
    });
    fireEvent.click(screen.getByRole("button", { name: "+ Add Card" }));

    await waitFor(() => {
      expect(screen.getByText("Implement auth")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Start →" }));

    await waitFor(() => {
      expect(screen.getByLabelText("Move Implement auth")).toHaveValue("in_progress");
    });

    fireEvent.click(screen.getByLabelText("Edit Implement auth"));
    fireEvent.change(screen.getByDisplayValue("Implement auth"), {
      target: { value: "Implement JWT auth" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(screen.getByText("Implement JWT auth")).toBeInTheDocument();
    });
  });
});
