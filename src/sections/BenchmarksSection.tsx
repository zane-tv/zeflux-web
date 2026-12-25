import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { REPO_URL } from '../data/zefluxData';
import type { TranslationSchema } from '../i18n/translations';

/** Bars are drawn to scale; `share` is the width of each in percent. */
const measurements = {
  browser: [
    { value: '199', other: '1,100', unit: 'MB', share: [18.1, 100] },
    { value: '347', other: '2,400', unit: 'ms', share: [14.5, 100] },
    { value: '49', other: '340', unit: 'MB', share: [14.4, 100] },
    { value: '2–5', other: '35', unit: '%', share: [14.3, 100] },
  ],
  release: [
    { value: '9', other: '800', unit: 'mW', share: [1.1, 100] },
    { value: '28', other: '3,270', unit: 'mW', share: [0.9, 100] },
    { value: '60', other: '23', unit: 'fps', share: [100, 38.3] },
    { value: '91', other: '292', unit: 'MB', share: [31.2, 100] },
    { value: '110', other: '230', unit: 'mW', share: [47.8, 100] },
  ],
} as const;
const groups = ['release', 'browser'] as const;

export function BenchmarksSection({ upcoming, t }: { upcoming: boolean; t: TranslationSchema }) {
  const [group, setGroup] = useState<typeof groups[number]>('release');
  const [selected, setSelected] = useState(0);
  const text = t.benchmarks;
  const { labels, ours, other, note } = text[group];
  const current = measurements[group][selected];
  return (
    <section id="benchmarks" className="section secondary">
      <div className="wrap">
        <div className="section-head">
          <SectionTitle copy={text} />
          <div className="options" role="group" aria-label={text.compare}>
            {groups.map(id => (
              <button key={id} aria-pressed={group === id} onClick={() => { setGroup(id); setSelected(0); }}>{text[id].name}</button>
            ))}
          </div>
        </div>
        <div className="comparison" aria-live="polite">
          <div>
            <p>{labels[selected]}</p>
            <div className="reading">{current.value}<span>{current.unit}</span></div>
          </div>
          <div>
            <div className="flex justify-between"><span>{ours}</span><span>{current.value} {current.unit}</span></div>
            <div className="measure-bar" style={{ width: `${current.share[0]}%` }} />
            <div className="flex justify-between"><span>{other}</span><span>{current.other} {current.unit}</span></div>
            <div className="measure-bar" style={{ width: `${current.share[1]}%` }} />
          </div>
        </div>
        <div className="comparison-list" role="group" aria-label={text.metric}>
          <div><span>{text.metric}</span><span>{ours}</span><span>{other}</span></div>
          {measurements[group].map((row, index) => (
            <button key={labels[index]} onClick={() => setSelected(index)} aria-pressed={index === selected}>
              <span>{labels[index]}</span><span>{row.value} {row.unit}</span><span>{row.other} {row.unit}</span>
            </button>
          ))}
        </div>
        <div className="measurement-notes">
          <p>{text.hardware} · {note}{group === 'release' && upcoming && ` ${t.upcoming}`}</p>
          <a href={`${REPO_URL}/blob/main/BENCHMARK.md`}>{text.report} <ArrowUpRight size={15} /></a>
        </div>
      </div>
    </section>
  );
}
