import React from "react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
    Home,
    CreditCard,
    MessageSquare,
    User,
    Bell
} from "lucide-react";

/**
 * ResidentNav - Mobile-first Bottom Navigation
 * Focused on core actions for tenant ease-of-use
 */
const ResidentNav = () => {
    const navItems = [
        { name: "Home", path: "/resident/dashboard", icon: Home },
        { name: "Payments", path: "/resident/payments", icon: CreditCard },
        { name: "Complaints", path: "/resident/complaints", icon: MessageSquare },
        { name: "Announcements", path: "/resident/announcements", icon: Bell },
        { name: "Profile", path: "/resident/profile", icon: User },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-slate-100 flex items-center justify-around px-2 py-3 md:hidden">
            {navItems.map((item) => (
                <NavLink
                    key={item.name}
                    to={item.path}
                    className={({ isActive }) =>
                        cn(
                            "flex flex-col items-center gap-1 px-3 transition-all duration-300",
                            isActive ? "text-[#7C3AED]" : "text-slate-400"
                        )
                    }
                >
                    {({ isActive }) => (
                        <>
                            <div className={cn(
                                "p-2 rounded-xl transition-all duration-300",
                                isActive ? "bg-purple-50" : "bg-transparent"
                            )}>
                                <item.icon className={cn("h-5 w-5", isActive ? "stroke-[2.5px]" : "stroke-[2px]")} />
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-tighter">{item.name}</span>
                        </>
                    )}
                </NavLink>
            ))}
        </nav>
    );
};

export default ResidentNav;
