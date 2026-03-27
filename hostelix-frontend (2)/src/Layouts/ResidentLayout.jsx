import React, { useState } from "react";
import ResidentNav from "@/components/resident/ResidentNav";
import ResidentSidebar from "@/components/resident/ResidentSidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * ResidentLayout - Premium Mobile-First Layout for Tenants
 * Enhanced with Desktop Sidebar
 */
const ResidentLayout = ({ children }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const toggleSidebar = () => setIsCollapsed(!isCollapsed);

    return (
        <div className="min-h-screen bg-slate-50 font-sans flex overflow-hidden w-full relative">
            {/* Desktop Sidebar Container */}
            <div
                className={cn(
                    "h-screen transition-all duration-500 ease-in-out fixed left-0 top-0 z-50",
                    isCollapsed ? "w-0 overflow-hidden -translate-x-full" : "w-72 translate-x-0"
                )}
            >
                <ResidentSidebar isCollapsed={isCollapsed} onToggle={toggleSidebar} />
            </div>

            {/* Main Content Area */}
            <main
                className={cn(
                    "flex-1 min-h-screen overflow-y-auto transition-all duration-500 ease-in-out w-full pb-24 md:pb-0",
                    isCollapsed ? "ml-0" : "md:ml-72"
                )}
            >
                {/* Top Mobile Header (Hidden on Desktop when sidebar is open) */}
                <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md px-6 py-4 flex items-center justify-between md:hidden border-b border-slate-50">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#7C3AED] h-10 w-10 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-100">
                            <span className="text-white font-black text-xl">P</span>
                        </div>
                        <div>
                            <h1 className="text-lg font-black text-slate-800 leading-none">PG Manager</h1>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Tenant Space</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-slate-400">
                            <Search className="h-5 w-5" />
                        </Button>
                        <Avatar className="h-10 w-10 border-2 border-white shadow-md ring-2 ring-purple-50">
                            <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop" />
                            <AvatarFallback className="font-bold">JD</AvatarFallback>
                        </Avatar>
                    </div>
                </header>

                {/* Desktop Toggle Button - Visible ONLY when sidebar is collapsed */}
                <div className={cn(
                    "fixed top-8 z-[60] transition-all duration-500 hidden md:block",
                    isCollapsed ? "opacity-100 left-0" : "opacity-0 -left-10 pointer-events-none"
                )}>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleSidebar}
                        className="h-12 w-12 rounded-l-none rounded-r-2xl bg-white shadow-xl shadow-slate-200 border-none hover:bg-purple-50 hover:text-[#7C3AED] transition-all duration-300"
                    >
                        <Menu className="h-6 w-6" />
                    </Button>
                </div>

                <div className={cn(
                    "max-w-md mx-auto px-6 pt-8 md:max-w-5xl transition-all duration-500",
                    isCollapsed ? "pl-16 md:pl-20" : ""
                )}>
                    {children}
                </div>
            </main>

            {/* Mobile Bottom Navigation */}
            <ResidentNav />
        </div>
    );
};

export default ResidentLayout;
