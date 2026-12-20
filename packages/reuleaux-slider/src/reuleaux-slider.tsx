import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  CENTER,
  DEFAULT_SNAP_POINTS,
  ORIGIN_CSS,
  REULEAUX_PATH,
  isSameValue,
  normalize,
  pointFromValue,
  snap,
  valueFromPoint,
  type Point,
  type ReuleauxValue,
} from './geometry.ts';
import { useControllableValue } from './use-controllable-value.ts';

/** What a custom knob may want to know to draw itself. */
export interface ReuleauxSliderKnobState {
  /** The current value. */
  value: ReuleauxValue;
  /** Whether the knob is being dragged. */
  dragging: boolean;
  /** Whether the slider has keyboard focus (`:focus-visible`), so the knob can show a focus ring. */
  focusVisible: boolean;
  /** Whether the slider is disabled. */
  disabled: boolean;
}

export interface ReuleauxSliderProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'defaultValue' | 'onChange'
> {
  /** The value, for a controlled slider: three values between 0 and 1, the largest of which is 1. Other numbers are normalized. */
  value?: ReuleauxValue;
  /** The starting value of an uncontrolled slider. Defaults to `[1, 1, 1]`, the centre. */
  defaultValue?: ReuleauxValue;
  /** Called with the new value on every change: while dragging, and on each key press. */
  onChange?: (value: ReuleauxValue) => void;
  /** Called with the final value when the user lets go of the knob, and after each key press. */
  onChangeEnd?: (value: ReuleauxValue) => void;
  /** The width (and height) of the slider: a number of pixels or any CSS length. Defaults to 300. */
  size?: number | string;
  /** The CSS `background` of the shape. Defaults to a colour wheel in which each point shows its value as RGB. */
  background?: string;
  /** The knob: an element, or a function that draws it from the slider's state. */
  knob?: ReactNode | ((state: ReuleauxSliderKnobState) => ReactNode);
  /**
   * The label at each corner, given its value. Defaults to a percentage.
   * Return `null` to leave a corner without a label.
   */
  formatLabel?: (value: number, corner: 0 | 1 | 2) => ReactNode;
  /** The name of each corner, which screen readers announce. Defaults to `['A', 'B', 'C']`. */
  names?: readonly [string, string, string];
  /** Values the knob snaps to while dragging. Defaults to the centre. */
  snapPoints?: readonly ReuleauxValue[];
  /** How close (per value) the knob must get to a snap point to snap to it. Defaults to 0.02. */
  snapThreshold?: number;
  /** How far one arrow key press moves the knob, as a fraction of the slider's width. Shift moves 10 times as far. Defaults to 0.01. */
  step?: number;
  /** Disables the slider. */
  disabled?: boolean;
}

// Layout effects do not run on the server, and React 18 warns about them there.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const percent = (value: number): string => `${Math.round(value * 100)}%`;

const defaultFormatLabel = (value: number): ReactNode => percent(value);

/**
 * The default background: a colour wheel in which every point shows its value
 * as an RGB colour, with `a` as red, `b` as green and `c` as blue.
 */
export const DEFAULT_BACKGROUND: string = [
  `radial-gradient(50% 50% at ${ORIGIN_CSS}, #fff, rgb(255 255 255 / 0))`,
  `conic-gradient(from 0deg at ${ORIGIN_CSS}, #00f, #0ff, #0f0, #ff0, #f00, #f0f, #00f)`,
].join(', ');

function DefaultKnob({ focusVisible, dragging }: ReuleauxSliderKnobState): ReactNode {
  return (
    <div
      style={{
        width: 22,
        height: 22,
        borderRadius: '50%',
        boxSizing: 'border-box',
        background: '#fff',
        border: '2px solid #111827',
        boxShadow: focusVisible
          ? '0 0 0 3px #fff, 0 0 0 6px #2563eb'
          : '0 1px 4px rgb(0 0 0 / 0.4)',
        transform: dragging ? 'scale(1.15)' : undefined,
        transition: 'transform 120ms ease, box-shadow 120ms ease',
      }}
    />
  );
}

/**
 * A slider for three values that can all reach 100% at the same time. The
 * largest value is always 100%: drag the knob towards a corner to make that
 * value the only one, or towards the centre to bring all three up together.
 */
export function ReuleauxSlider(props: ReuleauxSliderProps): ReactNode {
  const {
    value: valueProp,
    defaultValue = CENTER,
    onChange,
    onChangeEnd,
    size = 300,
    background = DEFAULT_BACKGROUND,
    knob,
    formatLabel = defaultFormatLabel,
    names = ['A', 'B', 'C'],
    snapPoints = DEFAULT_SNAP_POINTS,
    snapThreshold = 0.02,
    step = 0.01,
    disabled = false,
    style,
    onKeyDown,
    onFocus,
    onBlur,
    ...rest
  } = props;
  const [rawValue, setValue] = useControllableValue(valueProp, defaultValue, onChange);
  const value = normalize(rawValue);
  const rootRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [focusVisible, setFocusVisible] = useState(false);
  // useId gives characters that need escaping in a CSS url(); keep the rest, which stays unique.
  const clipId = `reuleaux-${useId().replaceAll(/[^\w-]/g, '')}`;

  // The value the next pointer or key event builds on. It runs ahead of
  // `value` while a drag outpaces React's renders.
  const latest = useRef(value);
  useIsomorphicLayoutEffect(() => {
    latest.current = value;
  });

  const update = (next: ReuleauxValue) => {
    if (isSameValue(latest.current, next)) return;
    latest.current = next;
    setValue(next);
  };

  const pointerValue = (event: PointerEvent<HTMLDivElement>): ReuleauxValue => {
    const rect = event.currentTarget.getBoundingClientRect();
    const point: Point = {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    };
    return snap(valueFromPoint(point), snapPoints, snapThreshold);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    rootRef.current?.focus({ preventScroll: true });
    setFocusVisible(false);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointers (as in tests) cannot be captured; the drag still works.
    }
    setDragging(true);
    update(pointerValue(event));
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging) update(pointerValue(event));
  };

  const handlePointerEnd = () => {
    if (!dragging) return;
    setDragging(false);
    onChangeEnd?.(latest.current);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (disabled || event.defaultPrevented) return;
    const distance = event.shiftKey ? step * 10 : step;
    const { x, y } = pointFromValue(latest.current);
    const targets: Partial<Record<string, Point>> = {
      ArrowLeft: { x: x - distance, y },
      ArrowRight: { x: x + distance, y },
      ArrowUp: { x, y: y - distance },
      ArrowDown: { x, y: y + distance },
    };
    const target = targets[event.key];
    const next = target ? valueFromPoint(target) : event.key === 'Home' ? CENTER : undefined;
    if (!next) return;
    event.preventDefault();
    // Key presses do not snap: small steps near a snap point would never get away from it.
    update(next);
    onChangeEnd?.(next);
  };

  const point = pointFromValue(value);
  const knobState: ReuleauxSliderKnobState = { value, dragging, focusVisible, disabled };
  const valueText = names.map((name, i) => `${name} ${percent(value[i] ?? 0)}`).join(', ');

  const rootStyle: CSSProperties = {
    width: size,
    maxWidth: '100%',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    fontVariantNumeric: 'tabular-nums',
    outline: 'none',
    opacity: disabled ? 0.6 : undefined,
    ...style,
  };

  return (
    <div
      aria-roledescription="Reuleaux slider"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value[0] * 100)}
      aria-valuetext={valueText}
      aria-disabled={disabled || undefined}
      {...rest}
      ref={rootRef}
      // A slider in two dimensions, which `<input type="range">` cannot be.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="slider"
      tabIndex={disabled ? -1 : 0}
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      style={rootStyle}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        onFocus?.(event);
        if (event.target === event.currentTarget) {
          setFocusVisible(event.currentTarget.matches(':focus-visible'));
        }
      }}
      onBlur={(event) => {
        onBlur?.(event);
        setFocusVisible(false);
      }}
    >
      <div data-part="label" data-corner="c" style={{ textAlign: 'center', marginBottom: 8 }}>
        {formatLabel(value[2], 2)}
      </div>
      <div
        data-part="track"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{
          position: 'relative',
          aspectRatio: '1',
          touchAction: 'none',
          cursor: disabled ? 'not-allowed' : dragging ? 'grabbing' : 'pointer',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={REULEAUX_PATH} />
          </clipPath>
        </svg>
        <div
          data-part="background"
          style={{ position: 'absolute', inset: 0, background, clipPath: `url(#${clipId})` }}
        />
        <div
          data-part="knob"
          style={{
            position: 'absolute',
            left: `${point.x * 100}%`,
            top: `${point.y * 100}%`,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            transition: dragging ? undefined : 'left 150ms ease, top 150ms ease',
          }}
        >
          {typeof knob === 'function' ? knob(knobState) : (knob ?? <DefaultKnob {...knobState} />)}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 8 }}>
        <span data-part="label" data-corner="a">
          {formatLabel(value[0], 0)}
        </span>
        <span data-part="label" data-corner="b">
          {formatLabel(value[1], 1)}
        </span>
      </div>
    </div>
  );
}
