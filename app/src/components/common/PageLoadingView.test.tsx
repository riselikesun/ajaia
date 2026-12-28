import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PageLoadingView } from "./PageLoadingView";

describe("PageLoadingView", () => {
  it("renders default loading message with status role", () => {
    render(<PageLoadingView />);
    expect(screen.getByRole("status").textContent).toContain("Loading...");
  });

  it("renders custom loading message", () => {
    render(<PageLoadingView message="Checking session..." />);
    expect(screen.getByRole("status").textContent).toContain(
      "Checking session..."
    );
  });
});
