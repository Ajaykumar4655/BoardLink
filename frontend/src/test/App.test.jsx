import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";

import App from "../App.jsx";
import { getApiBaseUrl } from "../config/env.js";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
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

describe("App", () => {
  it("renders BoardLink heading and displays online API status when health check succeeds", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({ status: "OK" })
    });

    render(<App />);

    expect(screen.getByText("Welcome to BoardLink")).toBeInTheDocument();
    expect(
      screen.getByText("Frontend is running successfully!")
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("online")).toBeInTheDocument();
    });
  });
});
