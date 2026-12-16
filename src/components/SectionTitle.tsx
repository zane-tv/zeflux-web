interface SectionCopy {
  title: string;
  emphasis: string;
}

export function SectionTitle({ copy }: { copy: SectionCopy }) {
  return (
    <h2 className="section-title">
      {copy.title} <em>{copy.emphasis}<span className="period">.</span></em>
    </h2>
  );
}
