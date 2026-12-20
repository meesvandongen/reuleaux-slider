import { useState, type ReactNode } from 'react';
import { ReuleauxSlider, normalize, type ReuleauxValue } from '@mvd/reuleaux-slider';

const REPO = 'https://github.com/meesvandongen/reuleaux-slider';
const NPM = 'https://www.npmjs.com/package/@mvd/reuleaux-slider';

const PRESETS: { label: string; value: ReuleauxValue }[] = [
  { label: 'White', value: [1, 1, 1] },
  { label: 'Red', value: [1, 0, 0] },
  { label: 'Yellow', value: [1, 1, 0] },
  { label: 'Teal', value: [0, 1, 0.8] },
  { label: 'Coral', value: [1, 0.5, 0.31] },
];

const percent = (v: number) => `${Math.round(v * 100)}%`;
const hex = (value: ReuleauxValue) =>
  `#${value
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
const fromHex = (color: string): ReuleauxValue =>
  normalize([1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16) / 255));

function Example({ title, children, code }: { title: string; children: ReactNode; code: string }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <div className="example">{children}</div>
      <pre>
        <code>{code.trim()}</code>
      </pre>
    </section>
  );
}

function Playground() {
  const [value, setValue] = useState<ReuleauxValue>([1, 0.5, 0.31]);
  const names = ['Red', 'Green', 'Blue'] as const;

  return (
    <section className="card playground">
      <h2>Mix a colour</h2>
      <p className="muted">
        Each point of the slider is its value as an RGB colour. It is controlled: the page owns the
        value, so the presets and the colour picker move the knob too.
      </p>
      <div className="playground-body">
        <ReuleauxSlider
          aria-label="Colour"
          names={names}
          value={value}
          onChange={setValue}
          formatLabel={(v, corner) => (
            <>
              <strong>{names[corner]}</strong> {percent(v)}
            </>
          )}
          knob={({ value: knobValue, focusVisible, dragging }) => (
            <div
              className="swatch-knob"
              data-focus={focusVisible || undefined}
              data-dragging={dragging || undefined}
              style={{ background: hex(knobValue) }}
            />
          )}
          size={320}
        />
        <div className="controls">
          <div className="swatch" style={{ background: hex(value) }}>
            <code>{hex(value)}</code>
          </div>
          <div className="buttons">
            {PRESETS.map((preset) => (
              <button key={preset.label} type="button" onClick={() => setValue(preset.value)}>
                {preset.label}
              </button>
            ))}
            <label className="picker">
              Pick any colour
              <input
                type="color"
                value={hex(value)}
                onChange={(event) => setValue(fromHex(event.target.value))}
              />
            </label>
          </div>
          <dl>
            <dt>
              <code>value</code>
            </dt>
            <dd>
              <code>[{value.map((v) => v.toFixed(3)).join(', ')}]</code>
            </dd>
          </dl>
          <p className="muted small">
            A picked colour is shown at full brightness: the largest value is always 100%. Focus the
            slider to use the arrow keys (Shift for bigger steps), or Home for the centre.
          </p>
        </div>
      </div>
    </section>
  );
}

export function App() {
  return (
    <main>
      <header>
        <h1>reuleaux-slider</h1>
        <p className="tagline">
          One knob for three values that can all reach 100% at the same time.
        </p>
        <pre className="install">
          <code>npm install @mvd/reuleaux-slider</code>
        </pre>
        <nav>
          <a href={REPO}>GitHub</a>
          <a href={NPM}>npm</a>
          <a href={`${REPO}#readme`}>Documentation</a>
        </nav>
      </header>

      <Playground />

      <section className="card how">
        <h2>How it works</h2>
        <ul>
          <li>
            <strong>A corner</strong> is one value at 100% and the others at 0%.
          </li>
          <li>
            <strong>The middle of an arc</strong> is the two values at its ends at 100%.
          </li>
          <li>
            <strong>The centre</strong> is all three at 100%.
          </li>
          <li>
            <strong>Moving towards the centre</strong> raises the smallest values; moving around it
            trades one value for the next.
          </li>
        </ul>
        <p className="muted">
          The largest value is always 100%, so the slider sets how the three relate, like the hue
          and saturation of a colour. Every value has exactly one spot, so the slider can show any
          value you give it.
        </p>
      </section>

      <div className="grid">
        <Example
          title="Uncontrolled"
          code={`
<ReuleauxSlider
  aria-label="Levels"
  defaultValue={[1, 0.4, 0.7]}
  onChangeEnd={(value) => save(value)}
/>`}
        >
          <ReuleauxSlider aria-label="Levels" defaultValue={[1, 0.4, 0.7]} size={240} />
        </Example>

        <Example
          title="Your own look"
          code={`
<ReuleauxSlider
  aria-label="Coffee"
  names={['Coffee', 'Milk', 'Sugar']}
  background="radial-gradient(circle at 50% 58%, #f5e6d3, #6f4e37)"
  knob={<span style={{ fontSize: 26 }}>☕</span>}
  formatLabel={(v, corner) =>
    \`\${['☕', '🥛', '🍬'][corner]} \${Math.round(v * 100)}%\`
  }
/>`}
        >
          <ReuleauxSlider
            aria-label="Coffee"
            names={['Coffee', 'Milk', 'Sugar']}
            background="radial-gradient(circle at 50% 58%, #f5e6d3, #6f4e37)"
            knob={<span style={{ fontSize: 26, lineHeight: 1 }}>☕</span>}
            formatLabel={(v, corner) => `${['☕', '🥛', '🍬'][corner]} ${Math.round(v * 100)}%`}
            size={240}
          />
        </Example>
      </div>

      <footer>
        MIT licensed · <a href={REPO}>meesvandongen/reuleaux-slider</a> · Also see{' '}
        <a href="https://tri-slider.mvd.im">tri-slider</a>, for three values that add up to 100%
      </footer>
    </main>
  );
}
