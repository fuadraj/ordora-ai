import {
  BarChart3,
  BrainCircuit,
  ClipboardList,
  Factory,
  History,
  LayoutDashboard,
  MessageSquareMore,
  PlusCircle,
  Settings,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";

export interface SidebarNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

const DASHBOARD_NAV_ITEMS: SidebarNavItem[] = [
  {
    label: "Overview",
    to: "/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Orders",
    to: "/dashboard/orders",
    icon: ClipboardList,
  },
  {
    label: "New Order",
    to: "/dashboard/new-order",
    icon: PlusCircle,
  },
  {
    label: "Analysis",
    to: "/dashboard/analysis",
    icon: BarChart3,
  },
  {
    label: "What-If Simulator",
    to: "/dashboard/simulator",
    icon: SlidersHorizontal,
  },
  {
    label: "Negotiation Assistant",
    to: "/dashboard/negotiation",
    icon: MessageSquareMore,
  },
  {
    label: "History",
    to: "/dashboard/history",
    icon: History,
  },
  {
    label: "Settings",
    to: "/dashboard/settings",
    icon: Settings,
  },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile / Tablet backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 flex h-screen w-64 flex-col overflow-x-hidden overflow-y-auto bg-[#0b1528] text-slate-200 border-r border-slate-800/80 transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Dashboard Navigation"
      >
        {/* Brand header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 px-5">
          <Link
            to="/"
            className="flex items-center gap-2.5 focus:outline-none"
            onClick={onClose}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/30">
              <BrainCircuit size={20} />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">
                ORDORA
              </span>
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Order Decision Support
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 py-5">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      className={
                        isActive
                          ? "text-white"
                          : "text-slate-400 group-hover:text-blue-400"
                      }
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom factory card */}
        <div className="shrink-0 border-t border-slate-800/80 p-4">
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-400">
                <Factory size={16} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">
                  Meghna Knitwear
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  18 Knit Lines • Gazipur
                </p>
              </div>
            </div>
            <Link
              to="/"
              onClick={onClose}
              className="mt-3 block rounded-lg border border-slate-700/80 py-1.5 text-center text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Back to Landing Page
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
