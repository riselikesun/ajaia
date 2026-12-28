import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { InfoPanel } from "./InfoPanel";

describe("InfoPanel", () => {
  it("renders heading, description, headerAction, and items with badges", () => {
    render(
      <InfoPanel
        heading="Status"
        description="System overview"
        headerAction={<button type="button">Refresh</button>}
        items={[
          { label: "Database", detail: "Connected", badgeText: "OK" },
          { label: "Auth", detail: "Ready" },
        ]}
      />
    );

    expect(screen.getByText("Status")).toBeTruthy();
    expect(screen.getByText("System overview")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Refresh" })).toBeTruthy();
    expect(screen.getByText("Database")).toBeTruthy();
    expect(screen.getByText("Connected")).toBeTruthy();
    expect(screen.getByText("OK")).toBeTruthy();
    expect(screen.getByText("Auth")).toBeTruthy();
  });
});
