import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useAsyncAction } from "./useAsyncAction";

describe("useAsyncAction", () => {
  it("tracks pending state and returns resolved result", async () => {
    const { result } = renderHook(() => useAsyncAction());

    expect(result.current.isPending).toBe(false);
    expect(result.current.errorMessage).toBeNull();

    let value: string | undefined;
    await act(async () => {
      value = await result.current.run(async () => "ok", "Failed");
    });

    expect(value).toBe("ok");
    expect(result.current.isPending).toBe(false);
    expect(result.current.errorMessage).toBeNull();
  });

  it("captures thrown error message and allows clearing", async () => {
    const { result } = renderHook(() => useAsyncAction());

    await act(async () => {
      await result.current.run(async () => {
        throw new Error("Server rejected request");
      }, "Fallback error");
    });

    expect(result.current.errorMessage).toBe("Server rejected request");
    expect(result.current.isPending).toBe(false);

    act(() => {
      result.current.clearError();
    });
    expect(result.current.errorMessage).toBeNull();
  });
});
