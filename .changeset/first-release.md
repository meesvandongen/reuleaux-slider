---
'@mvd/reuleaux-slider': major
---

First release on npm, as a TypeScript rewrite with hooks and pointer events.

- **Can be controlled**: a new mapping between the knob and the value works both ways exactly, so `value` and `onChange` work alongside the uncontrolled `defaultValue`. `onChangeEnd` is new.
- Supports touch and pen input, and keeps tracking a drag outside the slider.
- Can be used with the keyboard, and is announced to screen readers as a slider with every value.
- Has a colour wheel as its default background, a `knob` render function, `names`, `formatLabel`, snapping and `disabled`, and fills any `size` responsively.
- Exports its geometry helpers and TypeScript types.

The unfinished `isThreeWay` prop and the debugging overlays of the GitLab version are gone.
