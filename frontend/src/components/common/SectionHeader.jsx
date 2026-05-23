export function SectionHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? <p className="mb-2 text-sm font-black uppercase tracking-wide text-brand-600">{eyebrow}</p> : null}
        <h2 className="text-2xl font-black sm:text-3xl">{title}</h2>
        {description ? <p className="mt-3 text-slate-600">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
