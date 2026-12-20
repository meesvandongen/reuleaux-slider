import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach } from 'vite-plus/test';

// Tells React that this environment wraps updates in act().
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mounted: { root: Root; container: HTMLElement }[] = [];

afterEach(() => {
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
});

/** Renders into a fresh container in the page, and cleans up after the test. */
export function render(ui: ReactNode) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  mounted.push({ root, container });
  act(() => root.render(ui));
  return {
    container,
    rerender: (next: ReactNode) => act(() => root.render(next)),
    slider: () => container.querySelector<HTMLElement>('[role="slider"]')!,
    track: () => container.querySelector<HTMLElement>('[data-part="track"]')!,
  };
}

/**
 * Sends a pointer event at a point of an element, given as fractions of its
 * width and height.
 */
export function pointer(
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  element: HTMLElement,
  x: number,
  y: number,
) {
  const rect = element.getBoundingClientRect();
  act(() => {
    element.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        button: 0,
        clientX: rect.left + rect.width * x,
        clientY: rect.top + rect.height * y,
      }),
    );
  });
}

export const keyDown = (element: HTMLElement, key: string, init: KeyboardEventInit = {}) =>
  act(() => {
    element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
  });
