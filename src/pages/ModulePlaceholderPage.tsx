import { ArrowLeft, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ModulePlaceholderPageProps {
  title: string;
  description: string;
  badgeText: string;
  icon: LucideIcon;
  highlights: string[];
}

export function ModulePlaceholderPage({
  title,
  description,
  badgeText,
  icon: Icon,
  highlights,
}: ModulePlaceholderPageProps) {
  const navigate = useNavigate();

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Icon size={24} />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              <Sparkles size={12} />
              {badgeText}
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
              {title}
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
              {description}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 sm:text-sm"
        >
          <ArrowLeft size={15} />
          Back to Overview
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {highlights.map((item) => (
          <div
            key={item}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm text-slate-700"
          >
            {item}
          </div>
        ))}
      </div>
    </section>
  );
}
