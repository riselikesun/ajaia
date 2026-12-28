"use client";

import * as React from "react";

export interface UseAsyncActionResult {
  isPending: boolean;
  errorMessage: string | null;
  clearError: () => void;
  setError: (message: string | null) => void;
  run: <T>(
    action: () => Promise<T>,
    fallbackErrorMessage: string
  ) => Promise<T | undefined>;
}

/**
 * Reusable async action hook managing pending state and error capture.
 */
export function useAsyncAction(): UseAsyncActionResult {
  const [isPending, setIsPending] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const clearError = React.useCallback(() => {
    setErrorMessage(null);
  }, []);

  const run = React.useCallback(
    async <T,>(
      action: () => Promise<T>,
      fallbackErrorMessage: string
    ): Promise<T | undefined> => {
      setErrorMessage(null);
      setIsPending(true);
      try {
        return await action();
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : fallbackErrorMessage;
        setErrorMessage(message);
        return undefined;
      } finally {
        setIsPending(false);
      }
    },
    []
  );

  return {
    isPending,
    errorMessage,
    clearError,
    setError: setErrorMessage,
    run,
  };
}
