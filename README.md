<div align="center">

# reuleaux-slider

**One knob for three values that can all reach 100% at the same time.**

[![npm](https://img.shields.io/npm/v/@mvd/reuleaux-slider?color=cb3837&logo=npm)](https://www.npmjs.com/package/@mvd/reuleaux-slider)
[![CI](https://github.com/meesvandongen/reuleaux-slider/actions/workflows/ci.yml/badge.svg)](https://github.com/meesvandongen/reuleaux-slider/actions/workflows/ci.yml)
[![bundle size](https://img.shields.io/bundlejs/size/@mvd/reuleaux-slider)](https://bundlejs.com/?q=@mvd/reuleaux-slider)
[![types](https://img.shields.io/npm/types/@mvd/reuleaux-slider)](https://github.com/meesvandongen/reuleaux-slider/blob/main/packages/reuleaux-slider/src/reuleaux-slider.tsx)
[![license](https://img.shields.io/npm/l/@mvd/reuleaux-slider)](https://github.com/meesvandongen/reuleaux-slider/blob/main/LICENSE)

**[▶ Try the demo](https://reuleaux-slider.mvd.im)**

</div>

---

[tri-slider](https://github.com/meesvandongen/tri-slider) balances three shares that add up to 100%:
more of one means less of the others. Sometimes that is not what you want. Three effects that can all
be at full strength, three channels of a colour, three ingredients you can max out together: there,
**all three values should be able to reach 100% at the same time.**

**reuleaux-slider** gives you that with one knob in a
[Reuleaux triangle](https://en.wikipedia.org/wiki/Reuleaux_triangle), a triangle with rounded sides:

- **A corner** is that value at 100% and the others at 0%.
- **The middle of an arc** is the two values at its ends at 100% and the third at 0%.
- **The centre** is all three at 100%.
- In between, moving towards the centre raises the smaller values, and moving around it trades one
  value for the next.

The largest value is always 100%, so the slider sets how the three values relate to one another. If
you think of the values as red, green and blue, the slider is a colour wheel at full brightness, and
that is exactly what its default background shows.

```tsx
import { useState } from 'react';
import { ReuleauxSlider, type ReuleauxValue } from '@mvd/reuleaux-slider';

function Effects() {
  const [value, setValue] = useState<ReuleauxValue>([1, 0.5, 0.25]);
  return (
    <ReuleauxSlider
      aria-label="Effects"
      names={['Reverb', 'Delay', 'Chorus']}
      value={value}
      onChange={setValue}
    />
  );
}
```

## Features

- 🎯 **Controlled or uncontrolled**: pass `value` and `onChange`, or just a `defaultValue`. Every value
  has exactly one point on the slider, so the knob can always show the value you give it.
- 🖱️ **Mouse, touch and pen**: built on pointer events, and the drag keeps going outside the shape.
- ⌨️ **Keyboard**: arrow keys move the knob, <kbd>Shift</kbd> moves it further, <kbd>Home</kbd> centres it.
- ♿ **Accessible**: a focusable `role="slider"` that announces every value, such as "Reverb 100%, Delay 50%, Chorus 25%".
- 🎨 **Yours to style**: any CSS background, your own knob, your own labels, `data-*` attributes for state.
- 📦 **Small**: about 4.5 kB gzipped, no dependencies, ESM with TypeScript types, works with React 18 and 19.

## Install

```sh
npm install @mvd/reuleaux-slider
# or
pnpm add @mvd/reuleaux-slider
```

## Usage

### The value

A value is three numbers, `[a, b, c]`, each between 0 and 1, the largest of which is 1. Corner `a` is
bottom left, `b` bottom right and `c` at the top.

If you pass numbers whose largest is not 1, such as `[0.5, 0.25, 0]`, the slider scales them for you
(`[1, 0.5, 0]`); `[0, 0, 0]` shows as the centre. The slider always reports values whose largest is 1.

### Uncontrolled

```tsx
<ReuleauxSlider aria-label="Levels" defaultValue={[1, 0.4, 0.7]} onChangeEnd={(value) => save(value)} />
```

### Controlled

Keep the value in your own state. The slider shows whatever you pass, so you can set it from
elsewhere too: a reset button, a preset or a saved value.

```tsx
const [value, setValue] = useState<ReuleauxValue>([1, 1, 1]);

<ReuleauxSlider aria-label="Levels" value={value} onChange={setValue} />
<button onClick={() => setValue([1, 1, 0])}>Only a and b</button>
```

`onChange` fires on every move, while dragging and on each key press. `onChangeEnd` fires once when
the user lets go of the knob (and after each key press), which suits saving or fetching.

### A colour picker

With `a`, `b` and `c` as red, green and blue, the value is a colour at full brightness:

```tsx
const hex = (value: ReuleauxValue) =>
  '#' + value.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');

<ReuleauxSlider
  names={['Red', 'Green', 'Blue']}
  value={value}
  onChange={setValue}
  knob={({ value }) => <div className="knob" style={{ background: hex(value) }} />}
/>
```

To show any colour on the slider, pass its channels: `normalize` (or the slider itself) scales them
so the brightest channel is 1.

### Styling

- `size` sets the width and height, as pixels or any CSS length (`'100%'`, `'20rem'`).
- `background` takes any CSS background for the shape. The default is the colour wheel described
  above, exported as `DEFAULT_BACKGROUND`.
- `knob` takes an element, or a function that receives `{ value, dragging, focusVisible, disabled }`.
- `className` and `style` go on the root element, which also carries `data-dragging` and
  `data-disabled`. The parts inside have `data-part` (`track`, `background`, `knob`, `label`), and
  labels have `data-corner` (`a`, `b`, `c`).

## API

### `<ReuleauxSlider>`

| Prop            | Type                                         | Default             | Description                                                                                  |
| --------------- | -------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------- |
| `value`         | `[number, number, number]`                   |                     | The value of a controlled slider.                                                            |
| `defaultValue`  | `[number, number, number]`                   | `[1, 1, 1]`         | The starting value of an uncontrolled slider.                                                |
| `onChange`      | `(value) => void`                            |                     | Called on every change.                                                                      |
| `onChangeEnd`   | `(value) => void`                            |                     | Called when a drag ends, and after each key press.                                           |
| `size`          | `number \| string`                           | `300`               | The width and height, in pixels or as a CSS length.                                          |
| `background`    | `string`                                     | an RGB colour wheel | The CSS background of the shape.                                                             |
| `knob`          | `ReactNode \| (state) => ReactNode`          | a white circle      | The knob.                                                                                    |
| `formatLabel`   | `(value, corner: 0 \| 1 \| 2) => ReactNode`  | a percentage        | The label at each corner. Return `null` for none.                                            |
| `names`         | `[string, string, string]`                   | `['A', 'B', 'C']`   | The corner names that screen readers announce.                                               |
| `snapPoints`    | `[number, number, number][]`                 | the centre          | Values the knob snaps to while dragging. Pass `[]` to turn snapping off.                     |
| `snapThreshold` | `number`                                     | `0.02`              | How close, per value, the knob must get to a snap point.                                     |
| `step`          | `number`                                     | `0.01`              | How far an arrow key moves the knob, as a fraction of the width. <kbd>Shift</kbd> moves 10×. |
| `disabled`      | `boolean`                                    | `false`             | Disables the slider.                                                                         |

Any other prop, such as `aria-label`, `id`, `className` or `style`, goes on the root element, which
is the element with `role="slider"`.

### Keyboard

| Key                                                    | Action                                             |
| ------------------------------------------------------ | -------------------------------------------------- |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd>    | Move the knob in that direction.                   |
| <kbd>Shift</kbd> + arrow                               | Move 10 times as far.                              |
| <kbd>Home</kbd>                                        | Back to the centre: all three values at 100%.      |

### Helpers

- `normalize(numbers)`: makes any three numbers a valid value.
- `pointFromValue(value)` and `valueFromPoint(point)`: convert between a value and a point in the
  slider's square box, where `x` and `y` both run from 0 to 1. They are exact inverses.
- `isInside(point)`: whether a point lies in the shape.
- `REULEAUX_PATH`: the outline as an SVG path in a 1 by 1 box.
- `CENTER`, `DEFAULT_SNAP_POINTS` and `DEFAULT_BACKGROUND`.
- The types `ReuleauxValue`, `ReuleauxSliderProps`, `ReuleauxSliderKnobState` and `Point`.

## How the mapping works

Every value has its largest number at 1, so it lies on one of three faces of the unit cube:
`a = 1`, `b = 1` or `c = 1`. Seen along the diagonal from `(0, 0, 0)` to `(1, 1, 1)`, those three
faces form a hexagon with `(1, 1, 1)` in the middle, much like the hue and saturation of a colour. The
slider bends that hexagon into the Reuleaux triangle:

1. **Distance.** How far the knob is from the centre, as a fraction of the distance to the edge in
   that direction, is `1 − min(value)`. The centre is `(1, 1, 1)`, and the edge is every value that
   has a 0 in it.
2. **Direction.** The direction from the centre is split into six slices of 60°. Straight up is
   `(0, 0, 1)` (corner `c`), 60° clockwise is `(0, 1, 1)` (the middle of the right arc), 120° is
   `(0, 1, 0)` (corner `b`), and so on around. Within a slice, the middle number changes linearly.

Both steps can be undone exactly, so every value has exactly one point and every point exactly one
value. That is what lets the slider be controlled: it can place the knob for any value you pass, and
moving the knob gives back a value that places it in the same spot.

The first version of this slider took a value from the distance to each corner, cut it off, then
divided by the largest. Different points could give the same value, so a value did not say where the
knob should be, and the slider could only be uncontrolled.

## Development

This is a pnpm workspace that uses [Vite+](https://viteplus.dev) (`vp`):

| Path                                                   | What                                                         |
| ------------------------------------------------------ | ------------------------------------------------------------ |
| [`packages/reuleaux-slider`](packages/reuleaux-slider) | The library, published to npm as `@mvd/reuleaux-slider`.     |
| [`apps/demo`](apps/demo)                               | The demo site, deployed to Cloudflare Workers.               |

```sh
pnpm install
pnpm dev     # the demo, with the library's source, at http://localhost:5173
pnpm ready   # format, lint and type check, test, build: what CI runs
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for more.

## License

[MIT](LICENSE) © Mees van Dongen
