import React, { useState } from "react";
import OwnerSidebar from "@/components/owner/OwnerSidebar";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * OwnerLayout - Reusable layout for all Owner pages
 * Handles collapsible sidebar state and content adjustment
 */
const OwnerLayout = ({ children }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const toggleSidebar = () => setIsCollapsed(!isCollapsed);

    return (
        <div className="min-h-screen bg-slate-50 flex overflow-hidden w-full relative">
            {/* Sidebar Container */}
            <div
                className={cn(
                    "h-screen transition-all duration-500 ease-in-out fixed left-0 top-0 z-50",
                    isCollapsed ? "w-0 overflow-hidden -translate-x-full" : "w-72 translate-x-0"
                )}
            >
                <OwnerSidebar isCollapsed={isCollapsed} onToggle={toggleSidebar} />
            </div>

            {/* Main Content Area */}
            <main
                className={cn(
                    "flex-1 h-screen overflow-y-auto transition-all duration-500 ease-in-out w-full",
                    isCollapsed ? "ml-0" : "ml-72"
                )}
            >
                {/* Toggle Button - Visible ONLY when sidebar is collapsed */}
                <div className={cn(
                    "fixed top-8 z-[60] transition-all duration-500",
                    isCollapsed ? "opacity-100 left-0" : "opacity-0 -left-10 pointer-events-none"
                )}>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleSidebar}
                        className="h-12 w-12 rounded-l-none rounded-r-2xl bg-white shadow-xl shadow-slate-200 border-none hover:bg-purple-50 hover:text-[#7C3AED] transition-all duration-300 cursor-pointer"
                    >
                        <Menu className="h-6 w-6" />
                    </Button>

                </div>

                {/* Content Container */}
                <div className={cn(
                    "max-w-7xl mx-auto px-4 md:px-6 pb-8 transition-all duration-500",
                    isCollapsed ? "pl-16 md:pl-20" : ""
                )}>
                    {children}
                </div>
            </main>
        </div>
    );
};

export default OwnerLayout;
