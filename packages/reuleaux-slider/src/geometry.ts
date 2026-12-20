/**
 * The three values of a reuleaux-slider, in corner order: `[a, b, c]`, where
 * `a` is the bottom-left corner, `b` the bottom-right corner and `c` the top
 * corner. Each value is between 0 and 1, and the largest is always 1.
 */
export type ReuleauxValue = readonly [a: number, b: number, c: number];

/** A point in the slider's own square box: `x` and `y` both run from 0 to 1, `y` downwards. */
export interface Point {
  x: number;
  y: number;
}

/** All three values at 1: the centre of the slider. */
export const CENTER: ReuleauxValue = [1, 1, 1];

/** The centre, which the knob snaps to by default. */
export const DEFAULT_SNAP_POINTS: readonly ReuleauxValue[] = [CENTER];

/**
 * The shape, in a box of 1 by 1. The corners of an equilateral triangle with
 * sides of 1, joined by arcs of radius 1 around the opposite corner: the
 * shape of constant width that Franz Reuleaux described.
 */
const HEIGHT = Math.sqrt(3) / 2;
const CORNERS = [
  { x: 0, y: HEIGHT }, // a
  { x: 1, y: HEIGHT }, // b
  { x: 0.5, y: 0 }, // c
] as const;
/** The centroid of the triangle: as far from each corner as from the others. */
const ORIGIN: Point = { x: 0.5, y: (2 * HEIGHT) / 3 };

/** The outline of the shape as an SVG path in a 1 by 1 box, for `clipPathUnits="objectBoundingBox"`. */
export const REULEAUX_PATH: string = `M 0.5 0 A 1 1 0 0 0 0 ${HEIGHT} A 1 1 0 0 0 1 ${HEIGHT} A 1 1 0 0 0 0.5 0 Z`;

/** Where the centre of the shape is in its box, as CSS percentages. */
export const ORIGIN_CSS: string = `50% ${(ORIGIN.y * 100).toFixed(4)}%`;

const EPSILON = 1e-12;
const TAU = Math.PI * 2;
const SECTOR = TAU / 6;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/**
 * Makes any three numbers a valid value: negative and non-finite numbers count
 * as 0, and all three are scaled so that the largest is 1. Three zeros give
 * the centre.
 */
export function normalize(value: readonly number[]): ReuleauxValue {
  const [a = 0, b = 0, c = 0] = value.map((n) => (Number.isFinite(n) && n > 0 ? n : 0));
  const max = Math.max(a, b, c);
  if (max === 0) return CENTER;
  return [a / max, b / max, c / max];
}

/** Whether two values are the same, to within `epsilon` per value. */
export function isSameValue(left: ReuleauxValue, right: ReuleauxValue, epsilon = 1e-9): boolean {
  return (
    Math.abs(left[0] - right[0]) <= epsilon &&
    Math.abs(left[1] - right[1]) <= epsilon &&
    Math.abs(left[2] - right[2]) <= epsilon
  );
}

/** The first snap point within `threshold` of the value in every value, or the value itself. */
export function snap(
  value: ReuleauxValue,
  points: readonly ReuleauxValue[],
  threshold: number,
): ReuleauxValue {
  return points.find((point) => isSameValue(value, point, threshold)) ?? value;
}

/*
 * How the mapping works
 *
 * A value has its largest share at 1, so it lies on one of three faces of the
 * unit cube: a = 1, b = 1 or c = 1. Looked at along the diagonal from
 * (0, 0, 0) to (1, 1, 1), those faces form a hexagon with (1, 1, 1) in the
 * middle, like the hue and saturation of a colour at full brightness. The
 * slider bends that hexagon into the Reuleaux triangle:
 *
 * - The distance from the centre, as a fraction of the distance to the edge
 *   in that direction, is `1 - min(value)`. The centre is (1, 1, 1); the edge
 *   is every value with a 0 in it.
 * - The direction, in six slices of 60°, says which values are at 1 and how
 *   far the middle one is: corner `c` (0, 0, 1) is straight up, the middle of
 *   the right arc (0, 1, 1) 60° clockwise from it, corner `b` (0, 1, 0) at
 *   120°, and so on around.
 *
 * Both steps are one to one and can be undone exactly, so every value has
 * exactly one point and every point in the shape exactly one value. Moving
 * the knob straight towards a corner raises that corner's value to 1 and
 * lowers the other two evenly.
 */

/** The value on the edge in a direction, given as an angle clockwise from straight up. */
function edgeValue(angle: number): ReuleauxValue {
  const turns = (((angle % TAU) + TAU) % TAU) / SECTOR;
  const sector = Math.min(5, Math.floor(turns));
  const t = turns - sector;
  switch (sector) {
    case 0:
      return [0, t, 1]; // c → between b and c
    case 1:
      return [0, 1, 1 - t]; // → b
    case 2:
      return [t, 1, 0]; // → between a and b
    case 3:
      return [1, 1 - t, 0]; // → a
    case 4:
      return [1, 0, t]; // → between a and c
    default:
      return [1 - t, 0, 1]; // → c
  }
}

/** The direction of a value on the edge (one value 0, one value 1), clockwise from straight up. */
function edgeAngle([a, b, c]: ReuleauxValue): number {
  const min = Math.min(a, b, c);
  let sector: number;
  let t: number;
  if (c === 1 && a === min) [sector, t] = [0, b];
  else if (b === 1 && a === min) [sector, t] = [1, 1 - c];
  else if (b === 1) [sector, t] = [2, a];
  else if (a === 1 && c === min) [sector, t] = [3, 1 - b];
  else if (a === 1) [sector, t] = [4, c];
  else [sector, t] = [5, 1 - a];
  return (sector + t) * SECTOR;
}

/** How far the edge of the shape is from its centre in a direction (a unit vector). */
function edgeDistance(dx: number, dy: number): number {
  // The shape is where the three circles of radius 1 around the corners
  // overlap, so the edge is where the ray leaves the first of them:
  // |ORIGIN + r·d − corner| = 1, solved for r > 0.
  let distance = Number.POSITIVE_INFINITY;
  for (const corner of CORNERS) {
    const ox = ORIGIN.x - corner.x;
    const oy = ORIGIN.y - corner.y;
    const k = dx * ox + dy * oy;
    const r = -k + Math.sqrt(k * k - (ox * ox + oy * oy - 1));
    distance = Math.min(distance, r);
  }
  return distance;
}

/** Where the knob sits in the slider's box for a value. Values are normalized first. */
export function pointFromValue(value: readonly number[]): Point {
  const normal = normalize(value);
  const min = Math.min(...normal);
  const reach = 1 - min;
  if (reach < EPSILON) return { ...ORIGIN };
  // Exactly 1 for the largest value and 0 for the smallest, which edgeAngle relies on.
  const edge = normal.map((v) => clamp01((v - min) / reach));
  const angle = edgeAngle([edge[0] ?? 0, edge[1] ?? 0, edge[2] ?? 0]);
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const distance = reach * edgeDistance(dx, dy);
  return { x: ORIGIN.x + dx * distance, y: ORIGIN.y + dy * distance };
}

/**
 * The value for a point in the slider's box. Points outside the shape give the
 * value on its edge, in the same direction from the centre.
 */
export function valueFromPoint({ x, y }: Point): ReuleauxValue {
  const dx = x - ORIGIN.x;
  const dy = y - ORIGIN.y;
  const length = Math.hypot(dx, dy);
  if (length < EPSILON) return CENTER;
  const reach = Math.min(1, length / edgeDistance(dx / length, dy / length));
  const edge = edgeValue(Math.atan2(dx, -dy));
  return [1 - reach + reach * edge[0], 1 - reach + reach * edge[1], 1 - reach + reach * edge[2]];
}

/** Whether a point lies inside the shape (or on its edge). */
export function isInside({ x, y }: Point): boolean {
  return CORNERS.every((corner) => Math.hypot(x - corner.x, y - corner.y) <= 1 + 1e-9);
}
