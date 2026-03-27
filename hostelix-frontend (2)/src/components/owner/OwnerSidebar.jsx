import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Building2,
  Bed,
  Users,
  CreditCard,
  MessageSquare,
  Bell,
  LogOut,
  ChevronRight,
  Settings,
  Menu,
  Wallet
} from "lucide-react";
import { useAuth } from "@/context/useAuthHook";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

const menuItems = [
  { name: "Dashboard", path: "/owner/dashboard", icon: LayoutDashboard },
  { name: "PG Configuration", path: "/owner/pg", icon: Building2 },
  { name: "Rooms & Beds", path: "/owner/rooms", icon: Bed },
  { name: "Residents", path: "/owner/residents", icon: Users },
  { name: "Payments", path: "/owner/payments", icon: CreditCard },
  { name: "Complaints", path: "/owner/complaints", icon: MessageSquare },
  { name: "Announcements", path: "/owner/announcements", icon: Bell },
  { name: "Expenses", path: "/owner/expenses", icon: Wallet }
];

/**
 * OwnerSidebar - Ultra-Modern, Floating "No Lines" Redesign
 * Features: Floating card feel, Orange branding, Collapsible state toggle
 */
export default function OwnerSidebar({ isCollapsed, onToggle }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside
      className={cn(
        "h-screen transition-all duration-500 ease-in-out",
        isCollapsed ? "w-0 opacity-0 -translate-x-full" : "w-72 opacity-100 translate-x-0"
      )}
    >
      <div className="h-full w-full bg-white rounded-r-[2.5rem] shadow-[0_10px_50px_-15px_rgba(0,0,0,0.08)] flex flex-col pointer-events-auto border-none">
        {/* Branding & Toggle Section */}
        <div className="p-8 pb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="bg-[#7C3AED] p-2.5 rounded-2xl shadow-lg shadow-purple-100 ring-4 ring-purple-50/50">

              </div>
              <span className="text-2xl font-black text-slate-800 tracking-tight">
                PG<span className="text-[#7C3AED]">Manager</span>
              </span>
            </div>

            {/* Close Toggle Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggle}
              className="h-10 w-10 rounded-xl hover:bg-purple-50 hover:text-[#7C3AED] text-slate-400 transition-all duration-300 cursor-pointer"
            >
              <Menu className="h-6 w-6" />
            </Button>

          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] ml-1">
            Owner Control Center
          </p>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "group flex items-center justify-between rounded-2xl px-5 py-3.5 text-sm font-bold transition-all duration-300 cursor-pointer",
                  isActive
                    ? "bg-[#7C3AED] text-white shadow-lg shadow-purple-200"
                    : "text-slate-500 hover:bg-purple-50 hover:text-[#7C3AED]"
                )
              }

            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <item.icon
                      className={cn(
                        "h-5 w-5 transition-transform duration-300 group-hover:scale-110",
                        isActive ? "text-white" : "text-slate-400 group-hover:text-[#7C3AED]"
                      )}
                    />
                    <span>{item.name}</span>
                  </div>
                  {!isActive && (
                    <ChevronRight className="h-4 w-4 text-slate-300 opacity-0 group-hover:opacity-100 group-hover:text-[#7C3AED] transition-all -translate-x-2 group-hover:translate-x-0" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Profile & Footer Section */}
        <div className="p-6 pt-0">
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-5 py-4 text-sm font-extrabold text-slate-500 hover:text-red-600 hover:bg-red-50/50 rounded-2xl transition-all duration-300 group cursor-pointer"
          >

            <div className="h-8 w-8 rounded-lg bg-slate-50 group-hover:bg-red-100 flex items-center justify-center transition-colors">
              <LogOut className="h-4 w-4 text-slate-400 group-hover:text-red-500 transition-colors" />
            </div>
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
