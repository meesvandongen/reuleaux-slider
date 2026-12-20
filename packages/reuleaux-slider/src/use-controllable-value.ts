import { useState } from 'react';

/**
 * State that the parent may own (controlled: `value` is set) or leave to the
 * component (uncontrolled: only `defaultValue`). `setValue` calls `onChange`
 * either way, and only updates the internal state when uncontrolled.
 */
export function useControllableValue<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((value: T) => void) | undefined,
): [T, (next: T) => void] {
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;

  const setValue = (next: T) => {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  return [isControlled ? value : internal, setValue];
}
