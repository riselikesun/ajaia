import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AccessDeniedView } from "./AccessDeniedView";

describe("AccessDeniedView", () => {
  it("renders default restricted heading, description, centered header, and return link", () => {
    const { container } = render(<AccessDeniedView />);

    expect(screen.getByText("Access restricted")).toBeTruthy();
    expect(
      screen.getByText(
        "You do not have permission to view or edit this document."
      )
    ).toBeTruthy();
    const header = container.querySelector('[data-slot="card-header"]');
    expect(header?.className).toContain("justify-items-center");
    const link = screen.getByRole("link", { name: "Back to Workspace" });
    expect(link.getAttribute("href")).toBe("/");
  });

  it("supports custom heading and action link props", () => {
    render(
      <AccessDeniedView
        heading="No access"
        description="Ask the owner."
        actionLabel="Go home"
        actionHref="/docs"
      />
    );

    expect(screen.getByText("No access")).toBeTruthy();
    expect(screen.getByText("Ask the owner.")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Go home" }).getAttribute("href")
    ).toBe("/docs");
  });
});
