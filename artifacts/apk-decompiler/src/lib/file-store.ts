/**
 * In-memory singleton that holds the user's selected APK File object
 * across the landing → workspace route transition (same JS context, no page reload).
 * Cleared on full page refresh — workspace falls back to localStorage metadata only.
 */
let _file: File | null = null;

export const fileStore = {
  set(file: File | null) { _file = file; },
  get(): File | null { return _file; },
  clear() { _file = null; },
};
