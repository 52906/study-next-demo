export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="animate-pulse rounded-[2rem] bg-white p-8 shadow-sm">
        <div className="h-4 w-40 rounded bg-slate-200" />
        <div className="mt-6 h-10 w-2/3 rounded bg-slate-200" />
        <div className="mt-4 h-4 w-1/2 rounded bg-slate-200" />
      </div>
    </div>
  );
}
