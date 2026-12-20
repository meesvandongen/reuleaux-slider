import { describe, expect, it } from 'vite-plus/test';
import {
  CENTER,
  isInside,
  normalize,
  pointFromValue,
  snap,
  valueFromPoint,
  type ReuleauxValue,
} from '../src/geometry.ts';

const HEIGHT = Math.sqrt(3) / 2;

const expectValue = (actual: ReuleauxValue, expected: readonly number[], digits = 9) => {
  expect(actual).toHaveLength(3);
  actual.forEach((v, i) => expect(v).toBeCloseTo(expected[i] ?? Number.NaN, digits));
};

const expectPoint = (actual: { x: number; y: number }, x: number, y: number) => {
  expect(actual.x).toBeCloseTo(x, 9);
  expect(actual.y).toBeCloseTo(y, 9);
};

describe('pointFromValue', () => {
  it('puts the centre at the centroid', () => {
    expectPoint(pointFromValue(CENTER), 0.5, (2 * HEIGHT) / 3);
  });

  it('puts each single value at its corner', () => {
    expectPoint(pointFromValue([1, 0, 0]), 0, HEIGHT);
    expectPoint(pointFromValue([0, 1, 0]), 1, HEIGHT);
    expectPoint(pointFromValue([0, 0, 1]), 0.5, 0);
  });

  it('puts each pair of values in the middle of the arc between their corners', () => {
    expectPoint(pointFromValue([1, 1, 0]), 0.5, 1);
    const right = pointFromValue([0, 1, 1]);
    // The arc around corner a, at 30° above the base.
    expect(right.x).toBeCloseTo(Math.cos(Math.PI / 6), 9);
    expect(right.y).toBeCloseTo(HEIGHT - Math.sin(Math.PI / 6), 9);
  });

  it('normalizes values first', () => {
    expect(pointFromValue([0.5, 0, 0])).toEqual(pointFromValue([1, 0, 0]));
    expect(pointFromValue([0, 0, 0])).toEqual(pointFromValue(CENTER));
  });
});

describe('valueFromPoint', () => {
  it('inverts pointFromValue across the whole range', () => {
    // Every value has its largest value at 1; walk all three faces.
    for (const top of [0, 1, 2]) {
      for (let i = 0; i <= 20; i++) {
        for (let j = 0; j <= 20; j++) {
          const value = [i / 20, j / 20];
          value.splice(top, 0, 1);
          const normal = value as unknown as ReuleauxValue;
          expectValue(valueFromPoint(pointFromValue(normal)), normal);
        }
      }
    }
  });

  it('inverts valueFromPoint for points inside the shape', () => {
    for (let x = 0; x <= 1; x += 0.05) {
      for (let y = 0; y <= 1; y += 0.05) {
        if (!isInside({ x, y })) continue;
        const point = pointFromValue(valueFromPoint({ x, y }));
        expect(point.x).toBeCloseTo(x, 9);
        expect(point.y).toBeCloseTo(y, 9);
      }
    }
  });

  it('gives the edge value for points outside the shape', () => {
    // Far beyond corner c, straight up from the centre.
    expectValue(valueFromPoint({ x: 0.5, y: -5 }), [0, 0, 1]);
    // Below the bottom arc.
    expectValue(valueFromPoint({ x: 0.5, y: 3 }), [1, 1, 0]);
  });

  it('always has the largest value at 1, and all values between 0 and 1', () => {
    for (let x = -0.5; x <= 1.5; x += 0.1) {
      for (let y = -0.5; y <= 1.5; y += 0.1) {
        const value = valueFromPoint({ x, y });
        expect(Math.max(...value)).toBeCloseTo(1, 12);
        for (const v of value) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(1 + 1e-12);
        }
      }
    }
  });

  it('raises a corner and lowers the other two evenly on the way to it', () => {
    const centre = pointFromValue(CENTER);
    const halfway = { x: (centre.x + 0) / 2, y: (centre.y + HEIGHT) / 2 };
    expectValue(valueFromPoint(halfway), [1, 0.5, 0.5]);
  });
});

describe('normalize', () => {
  it('scales the values so that the largest is 1', () => {
    expectValue(normalize([0.5, 0.25, 0]), [1, 0.5, 0]);
    expectValue(normalize([2, 4, 1]), [0.5, 1, 0.25]);
  });

  it('treats negative and missing numbers as 0', () => {
    expectValue(normalize([-1, 0.5, Number.NaN]), [0, 1, 0]);
    expectValue(normalize([0, 0, 0]), CENTER);
  });
});

describe('snap', () => {
  it('snaps to a nearby snap point', () => {
    expect(snap([1, 0.99, 0.985], [CENTER], 0.02)).toBe(CENTER);
    const value: ReuleauxValue = [1, 0.9, 0.9];
    expect(snap(value, [CENTER], 0.02)).toBe(value);
  });
});
