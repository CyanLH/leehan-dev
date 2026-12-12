"use client";
import { useCallback, useSyncExternalStore } from "react";

type Option = { value: string };
type Choice = "case" | "service";
const change = "portfolio-choice";

function subscribe(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener(change, update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener(change, update);
  };
}

export function readChoice(key: Choice, options: readonly Option[]) {
  const value = new URLSearchParams(location.search).get(key);
  return (
    options.find((option) => option.value === value)?.value ?? options[0].value
  );
}

export function useProjectChoice(key: Choice, options: readonly Option[]) {
  const selected = useSyncExternalStore(
    subscribe,
    () => readChoice(key, options),
    () => options[0].value,
  );
  const choose = useCallback(
    (value: string) => {
      if (location.pathname !== "/" || value === readChoice(key, options))
        return;
      const url = new URL(location.href);
      if (value === options[0].value) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
      window.history.replaceState(null, "", url);
      window.dispatchEvent(new Event(change));
    },
    [key, options],
  );
  return [selected, choose] as const;
}
