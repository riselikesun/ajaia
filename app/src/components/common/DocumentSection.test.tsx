import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DocumentSection } from "./DocumentSection";

describe("DocumentSection", () => {
  it("renders children when hasItems is true", () => {
    render(
      <DocumentSection
        heading="My Documents"
        countLabel="2"
        description="Files you own"
        emptyTitle="No documents"
        hasItems
      >
        <div>Row 1</div>
      </DocumentSection>
    );

    expect(screen.getByText("My Documents")).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
    expect(screen.getByText("Files you own")).toBeTruthy();
    expect(screen.getByText("Row 1")).toBeTruthy();
    expect(screen.queryByText("No documents")).toBeNull();
  });

  it("renders empty state and optional emptyAction when hasItems is false", () => {
    render(
      <DocumentSection
        heading="Shared with me"
        emptyTitle="Nothing shared yet"
        emptyDescription="Shared documents appear here."
        emptyAction={<button type="button">Create first</button>}
        hasItems={false}
      />
    );

    expect(screen.getByText("Nothing shared yet")).toBeTruthy();
    expect(screen.getByText("Shared documents appear here.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Create first" })).toBeTruthy();
  });
});
