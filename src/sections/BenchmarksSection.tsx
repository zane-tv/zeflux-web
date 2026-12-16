import { useState } from 'react';
import { SectionTitle } from '../components/SectionTitle';
import type { TranslationSchema } from '../i18n/translations';

const measurements = [
  { value: '199', unit: 'MB', browser: '1,100', pct: 18.1 },
  { value: '347', unit: 'ms', browser: '2,400', pct: 14.5 },
  { value: '49', unit: 'MB', browser: '340', pct: 14.4 },
  { value: '2–5', unit: '%', browser: '35', pct: 14.3 },
];

export function BenchmarksSection({ t }: { t: TranslationSchema }) {
  const [selected, setSelected] = useState(0);
  const text = t.benchmarks;
  const current = measurements[selected];
  return (
    <section id="benchmarks" className="section secondary">
      <div className="wrap">
        <div className="section-head"><SectionTitle copy={text} /><p>{text.hardware}</p></div>
        <div className="comparison" aria-live="polite">
          <div>
            <p>{text.labels[selected]}</p>
            <div className="reading">{current.value}<span>{current.unit}</span></div>
          </div>
          <div>
            <div className="flex justify-between"><span>Zeflux</span><span>{current.value} {current.unit}</span></div>
            <div className="measure-bar" style={{ width: `${current.pct}%` }} />
            <div className="flex justify-between"><span>{text.compare}</span><span>{current.browser} {current.unit}</span></div>
            <div className="measure-bar" />
          </div>
        </div>
        <div className="comparison-list" role="group" aria-label={text.metric}>
          <div><span>{text.metric}</span><span>Zeflux</span><span>{text.compare}</span></div>
          {measurements.map(({ value, unit, browser }, index) => (
            <button key={text.labels[index]} onClick={() => setSelected(index)} aria-pressed={index === selected}>
              <span>{text.labels[index]}</span><span>{value} {unit}</span><span>{browser} {unit}</span>
            </button>
          ))}
        </div>
        <div className="measurement-notes">
          <p>{text.detail}</p>
          <p>{text.frame}: Orb 7.68 ms · {text.budget}: 8.33 ms</p>
        </div>
      </div>
    </section>
  );
}
