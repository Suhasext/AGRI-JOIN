import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIX = 'agrijoin.draft.';

/**
 * Form state that survives reloads and interruptions (PRD FR-01 and section 8).
 * Values are written to localStorage on every change and removed with `clear()` after a successful save.
 */
export function useDraft<T extends object>(key: string, initial: () => T) {
  const storageKey = PREFIX + key;
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return { ...initial(), ...(JSON.parse(raw) as Partial<T>) };
    } catch {
      // ignore unreadable drafts
    }
    return initial();
  });
  const cleared = useRef(false);

  useEffect(() => {
    if (cleared.current) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // storage unavailable: draft simply isn't preserved
    }
  }, [storageKey, value]);

  const update = useCallback((patch: Partial<T>) => {
    cleared.current = false;
    setValue((v) => ({ ...v, ...patch }));
  }, []);

  const clear = useCallback(() => {
    cleared.current = true;
    localStorage.removeItem(storageKey);
  }, [storageKey]);

  const reset = useCallback(
    (next: T) => {
      localStorage.removeItem(storageKey);
      cleared.current = false;
      setValue(next);
    },
    [storageKey],
  );

  return { value, update, clear, reset };
}

export function clearAllDrafts() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k));
}
