import { useState, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { REPO_URL } from '../data/zefluxData';
import type { TranslationSchema } from '../i18n/translations';
import type { Locale } from '../types/studio';

/** Chapter 7 of BENCHMARK.md. `theirs` reaches from the better to the worse of Chrome and Electron. */
const measurements: { unit: string; ours: number; theirs: [better: number, worse: number] }[] = [
  { unit: 'MB', ours: 272, theirs: [612, 916] },
  { unit: '%', ours: 2.3, theirs: [7.1, 11.4] },
  { unit: 'ms', ours: 336, theirs: [420, 576] },
  { unit: 'MB', ours: 50, theirs: [116, 278] },
];

export function BenchmarksSection({ locale, t }: { locale: Locale; t: TranslationSchema }) {
  const [selected, setSelected] = useState(0);
  const text = t.benchmarks;
  const current = measurements[selected];
  const show = (unit: string, ...values: number[]) =>
    values.map(n => n.toLocaleString(locale)).join('–') + (unit === '%' ? unit : ` ${unit}`);
  const [better, worse] = current.theirs;

  return (
    <section id="benchmarks" className="section secondary">
      <div className="wrap">
        <div className="section-head"><SectionTitle copy={text} /></div>
        <div className="comparison" aria-live="polite">
          <div>
            <p>{text.labels[selected]}</p>
            <div className="reading">{current.ours.toLocaleString(locale)}<span>{current.unit}</span></div>
          </div>
          <div>
            <div className="flex justify-between"><span>{text.ours}</span><span>{show(current.unit, current.ours)}</span></div>
            <div className="measure-bar" style={{ width: `${current.ours / worse * 100}%` }} />
            <div className="flex justify-between"><span>{text.theirs}</span><span>{show(current.unit, better, worse)}</span></div>
            <div className="measure-bar" style={{ '--better': `${better / worse * 100}%` } as CSSProperties} />
          </div>
        </div>
        <div className="comparison-list" role="group" aria-label={text.metric}>
          <div><span>{text.metric}</span><span>{text.ours}</span><span>{text.theirs}</span></div>
          {measurements.map((row, index) => (
            <button key={text.labels[index]} onClick={() => setSelected(index)} aria-pressed={index === selected}>
              <span>{text.labels[index]}</span><span>{show(row.unit, row.ours)}</span><span>{show(row.unit, ...row.theirs)}</span>
            </button>
          ))}
        </div>
        <div className="measurement-notes">
          <p>{text.note}</p>
          <a href={`${REPO_URL}/blob/main/BENCHMARK.md`}>{text.report} <ArrowUpRight size={15} /></a>
        </div>
      </div>
    </section>
  );
}
