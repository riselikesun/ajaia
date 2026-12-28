import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { HeaderBar } from "./HeaderBar";

describe("HeaderBar", () => {
  it("renders link brand when titleHref is provided alongside slots", () => {
    render(
      <HeaderBar
        title="Ajaia Docs"
        titleHref="/home"
        icon={<span data-testid="logo-icon">D</span>}
        leftContent={<span>Workspace</span>}
        rightContent={<button type="button">Action</button>}
      />
    );

    const link = screen.getByRole("link", { name: /Ajaia Docs/ });
    expect(link.getAttribute("href")).toBe("/home");
    expect(screen.getByTestId("logo-icon")).toBeTruthy();
    expect(screen.getByText("Workspace")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Action" })).toBeTruthy();
  });

  it("renders static brand text when titleHref is omitted", () => {
    render(<HeaderBar title="Static Title" />);

    expect(screen.getByText("Static Title")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
