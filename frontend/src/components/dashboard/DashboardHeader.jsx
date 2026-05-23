export function DashboardHeader({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div><h1 className="text-2xl font-black sm:text-3xl">{title}</h1>{description ? <p className="mt-1 text-slate-500">{description}</p> : null}</div>
      {action}
    </div>
  );
}
