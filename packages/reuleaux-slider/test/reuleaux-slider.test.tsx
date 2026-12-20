import { act, useState } from 'react';
import { describe, expect, it, vi } from 'vite-plus/test';
import { ReuleauxSlider, pointFromValue, type ReuleauxValue } from '../src/index.ts';
import { keyDown, pointer, render } from './render.tsx';

const HEIGHT = Math.sqrt(3) / 2;
const values = (value: ReuleauxValue | undefined) => value?.map((v) => Number(v.toFixed(3)));

describe('ReuleauxSlider', () => {
  it('renders an accessible slider with a label per corner', () => {
    const { slider, container } = render(
      <ReuleauxSlider aria-label="Colour" defaultValue={[1, 0.5, 0.25]} />,
    );
    expect(slider().getAttribute('aria-label')).toBe('Colour');
    expect(slider().getAttribute('aria-valuetext')).toBe('A 100%, B 50%, C 25%');
    expect(slider().tabIndex).toBe(0);
    const labels = [...container.querySelectorAll('[data-part="label"]')].map(
      (el) => el.textContent,
    );
    expect(labels).toEqual(['25%', '100%', '50%']);
  });

  it('is uncontrolled without a value: it moves by itself and reports changes', () => {
    const onChange = vi.fn<(value: ReuleauxValue) => void>();
    const onChangeEnd = vi.fn<(value: ReuleauxValue) => void>();
    const { track, slider } = render(
      <ReuleauxSlider onChange={onChange} onChangeEnd={onChangeEnd} />,
    );

    pointer('pointerdown', track(), 0.5, 0);
    expect(values(onChange.mock.lastCall?.[0])).toEqual([0, 0, 1]);
    pointer('pointermove', track(), 0, HEIGHT);
    expect(values(onChange.mock.lastCall?.[0])).toEqual([1, 0, 0]);
    expect(onChangeEnd).not.toHaveBeenCalled();
    pointer('pointerup', track(), 0, HEIGHT);

    expect(values(onChangeEnd.mock.lastCall?.[0])).toEqual([1, 0, 0]);
    expect(slider().getAttribute('aria-valuetext')).toBe('A 100%, B 0%, C 0%');
  });

  it('is controlled with a value: it shows the value and only reports changes', () => {
    const onChange = vi.fn<(value: ReuleauxValue) => void>();
    const { track, slider, rerender } = render(
      <ReuleauxSlider value={[1, 0.5, 0]} onChange={onChange} />,
    );

    pointer('pointerdown', track(), 0.5, 0);
    pointer('pointerup', track(), 0.5, 0);
    expect(values(onChange.mock.lastCall?.[0])).toEqual([0, 0, 1]);
    // The parent did not take the change, so the slider still shows its value.
    expect(slider().getAttribute('aria-valuetext')).toBe('A 100%, B 50%, C 0%');

    rerender(<ReuleauxSlider value={[0.2, 1, 0.6]} onChange={onChange} />);
    expect(slider().getAttribute('aria-valuetext')).toBe('A 20%, B 100%, C 60%');
  });

  it('places the knob exactly where the controlled value belongs', () => {
    const value: ReuleauxValue = [0.3, 1, 0.7];
    const { container } = render(<ReuleauxSlider value={value} />);
    const knob = container.querySelector<HTMLElement>('[data-part="knob"]')!;
    const { x, y } = pointFromValue(value);
    expect(Number.parseFloat(knob.style.left)).toBeCloseTo(x * 100, 3);
    expect(Number.parseFloat(knob.style.top)).toBeCloseTo(y * 100, 3);
  });

  it('round-trips through a parent that owns the value', () => {
    function Parent() {
      const [value, setValue] = useState<ReuleauxValue>([1, 1, 1]);
      return (
        <>
          <ReuleauxSlider value={value} onChange={setValue} step={0.1} />
          <output>{value.map((v) => v.toFixed(2)).join(' ')}</output>
          <button type="button" onClick={() => setValue([0, 1, 0.5])}>
            preset
          </button>
        </>
      );
    }
    const { slider, container } = render(<Parent />);
    const output = () => container.querySelector('output')?.textContent;

    act(() => container.querySelector('button')!.click());
    expect(output()).toBe('0.00 1.00 0.50');
    // From the preset, one step left and one step right lands back on it exactly.
    keyDown(slider(), 'ArrowLeft');
    expect(output()).not.toBe('0.00 1.00 0.50');
    keyDown(slider(), 'ArrowRight');
    expect(output()).toBe('0.00 1.00 0.50');
  });

  it('snaps to the centre while dragging', () => {
    const onChange = vi.fn<(value: ReuleauxValue) => void>();
    const { track } = render(<ReuleauxSlider defaultValue={[1, 0, 0]} onChange={onChange} />);
    pointer('pointerdown', track(), 0.501, (2 * HEIGHT) / 3);
    expect(onChange.mock.lastCall?.[0]).toEqual([1, 1, 1]);
  });

  it('can be moved with the keyboard', () => {
    const onChange = vi.fn<(value: ReuleauxValue) => void>();
    const { slider } = render(<ReuleauxSlider defaultValue={[1, 1, 1]} onChange={onChange} />);
    keyDown(slider(), 'ArrowUp', { shiftKey: true });
    const [a, b, c] = onChange.mock.lastCall?.[0] ?? [];
    expect(c).toBe(1);
    expect(a).toBeCloseTo(b ?? Number.NaN, 9);
    expect(a).toBeLessThan(1);
    keyDown(slider(), 'Home');
    expect(onChange.mock.lastCall?.[0]).toEqual([1, 1, 1]);
  });

  it('does nothing when disabled', () => {
    const onChange = vi.fn<(value: ReuleauxValue) => void>();
    const { track, slider } = render(<ReuleauxSlider disabled onChange={onChange} />);
    pointer('pointerdown', track(), 0, 1);
    keyDown(slider(), 'ArrowLeft');
    expect(onChange).not.toHaveBeenCalled();
    expect(slider().getAttribute('aria-disabled')).toBe('true');
  });

  it('gives every slider its own clip path', () => {
    const { container } = render(
      <>
        <ReuleauxSlider />
        <ReuleauxSlider />
      </>,
    );
    const ids = [...container.querySelectorAll('clipPath')].map((el) => el.id);
    expect(new Set(ids).size).toBe(2);
    const background = container.querySelector<HTMLElement>('[data-part="background"]')!;
    expect(background.style.clipPath).toBe(`url("#${ids[0]}")`);
  });
});
