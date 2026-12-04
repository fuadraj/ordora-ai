export function getInputClassName(hasError?: boolean): string {
  return `w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
    hasError
      ? "border-rose-300 bg-rose-50/40 focus:border-rose-500 focus:bg-white focus:ring-rose-500/20"
      : "border-slate-200 bg-slate-50/60 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-blue-500/20"
  }`;
}
