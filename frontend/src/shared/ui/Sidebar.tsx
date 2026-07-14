import { useState } from "react";
import {
  LayoutDashboard,
  MonitorDot,
  Menu,
  X,
  CircleFadingPlus,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const menuItems = [
  { label: "View Scenario", path: "/scenarios", icon: <LayoutDashboard size={18} /> },
  { label: "Create Scenario", path: "/scenario", icon: <CircleFadingPlus size={18} /> },
  { label: "View Dashboard", path: "/dashboard", icon: <MonitorDot size={18} /> },
];

export const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      <button
        onClick={toggleSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 mt-[58px] rounded-xl border border-white/10 bg-black/40  p-2.5 text-white backdrop-blur-xl shadow-lg shadow-black/30 transition hover:bg-slate-800"
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-40
          mt-[120px] ml-4 w-64 h-fit p-6
          rounded-2xl border border-white/10
         bg-black/40  backdrop-blur-xl
          shadow-xl shadow-black/30
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-4" : "-translate-x-full"}
          lg:static lg:translate-x-0 lg:flex lg:flex-col
        `}
      >
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`group relative flex items-center gap-3 overflow-hidden rounded-xl px-4 py-3 transition-all duration-300 ${
                  isActive
                    ? "border border-blue-500/20 bg-blue-600/20 text-blue-400 shadow-md shadow-blue-500/10"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {!isActive && (
                  <span className="absolute left-0 top-0 h-full w-0 bg-blue-500/10 transition-all duration-300 group-hover:w-full" />
                )}

                <span
                  className={`relative z-10 transition ${
                    isActive
                      ? "text-blue-400"
                      : "text-slate-500 group-hover:text-white"
                  }`}
                >
                  {item.icon}
                </span>

                <span className="relative z-10 text-sm font-medium tracking-wide">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
};