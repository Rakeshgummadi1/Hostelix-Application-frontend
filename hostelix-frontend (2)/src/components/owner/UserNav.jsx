import { useAuth } from "@/context/useAuthHook";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

/**
 * UserNav - Compact user profile widget for the top navigation
 * Designed to sit next to page-level actions
 */
const UserNav = () => {
    const { user } = useAuth();

    // Helper to get initials
    const getInitials = (name) => {
        if (!name || name === "Owner") return "O";
        return name
            .split(" ")
            .filter(Boolean)
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    /**
     * Why user?.name?
     * Our Login.jsx transforms the backend response:
     * userData = { id: ownerData.ownerId, name: ownerData.ownerName, ... }
     */
    const ownerDisplayName = user?.name || "Owner";

    return (
        <div className="flex items-center gap-4 bg-white/50 backdrop-blur-sm p-1.5 pr-4 rounded-full shadow-sm hover:shadow-md transition-all duration-300 group border-none">
            {/* Profile Section */}
            <div className="flex items-center gap-3 cursor-pointer">
                <div className="text-right hidden sm:block">
                    <p className="text-sm font-black text-slate-800 leading-none mb-1">
                        {ownerDisplayName}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                        Owner
                    </p>
                </div>

                <div className="relative">
                    <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm transition-transform duration-300 group-hover:scale-105">
                        <AvatarImage src="" />
                        <AvatarFallback className="bg-purple-100 text-[#7C3AED] font-black text-xs">
                            {getInitials(ownerDisplayName)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
            </div>
        </div>
    );
};

export default UserNav;
