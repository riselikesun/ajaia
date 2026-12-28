import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { TabbedFormCard } from "./TabbedFormCard";

describe("TabbedFormCard", () => {
  it("renders tabs, fields, banner, and forwards tab/field/submit events", () => {
    const onTabChange = vi.fn();
    const onFieldChange = vi.fn();
    const onSubmit = vi.fn();
    const onBannerDismiss = vi.fn();

    render(
      <TabbedFormCard
        title="Card Title"
        subtitle="Card subtitle"
        tabs={[
          { id: "a", label: "Tab A" },
          { id: "b", label: "Tab B" },
        ]}
        activeTabId="a"
        onTabChange={onTabChange}
        fields={[
          { id: "email", label: "Email", type: "email", value: "a@b.com" },
        ]}
        onFieldChange={onFieldChange}
        bannerMessage="Alert text"
        onBannerDismiss={onBannerDismiss}
        submitLabel="Continue"
        onSubmit={onSubmit}
        footerText="Footer hint"
      />
    );

    expect(screen.getByText("Card Title")).toBeTruthy();
    expect(screen.getByText("Card subtitle")).toBeTruthy();
    expect(screen.getByText("Footer hint")).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: "Tab B" }));
    expect(onTabChange).toHaveBeenCalledWith("b");

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "new@b.com" },
    });
    expect(onFieldChange).toHaveBeenCalledWith("email", "new@b.com");

    fireEvent.click(screen.getByRole("button", { name: "Dismiss banner" }));
    expect(onBannerDismiss).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("disables inputs and submit button when isSubmitting is true", () => {
    render(
      <TabbedFormCard
        title="Submitting Form"
        tabs={[
          { id: "a", label: "Tab A" },
          { id: "b", label: "Tab B" },
        ]}
        activeTabId="a"
        onTabChange={() => {}}
        fields={[{ id: "name", label: "Name", value: "Alice" }]}
        onFieldChange={() => {}}
        submitLabel="Save"
        loadingLabel="Saving..."
        isSubmitting
        onSubmit={() => {}}
      />
    );

    const input = screen.getByLabelText("Name") as HTMLInputElement;
    const submitBtn = screen.getByRole("button", {
      name: "Saving...",
    }) as HTMLButtonElement;

    expect(input.disabled).toBe(true);
    expect(submitBtn.disabled).toBe(true);
  });
});
