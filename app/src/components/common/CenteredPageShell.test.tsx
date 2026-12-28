import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CenteredPageShell } from "./CenteredPageShell";

describe("CenteredPageShell", () => {
  it("renders brand mark, centered child content, and footer text", () => {
    render(
      <CenteredPageShell
        brandTitle="Ajaia Docs"
        brandIcon={<span data-testid="brand-icon">I</span>}
        footerText="Bottom note"
      >
        <div>Inner card</div>
      </CenteredPageShell>
    );

    expect(screen.getByText("Ajaia Docs")).toBeTruthy();
    expect(screen.getByTestId("brand-icon")).toBeTruthy();
    expect(screen.getByText("Inner card")).toBeTruthy();
    expect(screen.getByText("Bottom note")).toBeTruthy();
  });

  it("omits optional brand mark and footer when omitted", () => {
    render(
      <CenteredPageShell>
        <div>Only child</div>
      </CenteredPageShell>
    );

    expect(screen.getByText("Only child")).toBeTruthy();
    expect(screen.queryByText("Ajaia Docs")).toBeNull();
  });
});
