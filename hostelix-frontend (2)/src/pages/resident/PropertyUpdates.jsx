import React from "react";
import ResidentLayout from "@/Layouts/ResidentLayout";
import {
    Bell,
    Calendar,
    CheckCircle2,
    Clock,
    Megaphone,
    Loader2,
    Sparkles,
    AlertTriangle,
    Info
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/useAuthHook";
import announcementService from "@/api/announcementService";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

/**
 * PropertyUpdates - Premium Announcement Timeline
 */
const PropertyUpdates = () => {
    const { user } = useAuth();
    const [loading, setLoading] = React.useState(true);
    const [updates, setUpdates] = React.useState([]);

    const fetchUpdates = React.useCallback(async () => {
        const rId = user?.residentId || user?.id || 1;
        try {
            setLoading(true);
            const response = await announcementService.getResidentAnnouncements(rId);
            setUpdates(response.data || []);
        } catch (error) {
            console.error("Fetch Updates Error:", error);
        } finally {
            setLoading(false);
        }
    }, [user?.residentId]);

    React.useEffect(() => { fetchUpdates(); }, [fetchUpdates]);

    const getTypeStyle = (type) => {
        switch (type) {
            case "ALERT": return { gradient: "from-red-500 to-rose-500", badge: "bg-red-50 text-red-600", icon: AlertTriangle, iconBg: "bg-red-100 text-red-500" };
            case "MAINTENANCE": return { gradient: "from-slate-500 to-gray-500", badge: "bg-slate-100 text-slate-600", icon: Clock, iconBg: "bg-slate-100 text-slate-500" };
            case "PAYMENT": return { gradient: "from-amber-500 to-orange-500", badge: "bg-amber-50 text-amber-600", icon: Bell, iconBg: "bg-amber-100 text-amber-500" };
            default: return { gradient: "from-blue-500 to-indigo-500", badge: "bg-blue-50 text-blue-600", icon: Info, iconBg: "bg-blue-100 text-blue-500" };
        }
    };

    return (
        <ResidentLayout>
            <div className="space-y-8 pb-12 text-left max-w-2xl mx-auto md:max-w-none">
                {/* ─── Header ─── */}
                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-500 via-[#7C3AED] to-purple-600 p-8 text-white">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl" />
                    <div className="relative z-10 flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <Megaphone className="h-7 w-7" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black tracking-tight">Announcements</h2>
                            <p className="text-purple-100 font-bold text-sm mt-0.5">Property notice board</p>
                        </div>
                    </div>
                </div>

                {/* ─── Feed ─── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {loading ? (
                        <div className="col-span-full py-20 flex flex-col items-center justify-center gap-4 text-slate-300">
                            <div className="relative">
                                <div className="h-14 w-14 rounded-full border-4 border-blue-100 border-t-blue-500 animate-spin" />
                                <Megaphone className="h-5 w-5 text-blue-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                            </div>
                            <p className="font-black text-[10px] uppercase tracking-widest">Checking for updates...</p>
                        </div>
                    ) : updates.length > 0 ? (
                        updates.map((update, idx) => {
                            const style = getTypeStyle(update.type);
                            const TypeIcon = style.icon;
                            return (
                                <Card
                                    key={update.id}
                                    className="border-none shadow-[0_4px_20px_rgb(0,0,0,0.04)] rounded-[1.5rem] bg-white group overflow-hidden hover:shadow-xl transition-all duration-500"
                                    style={{ animationDelay: `${idx * 80}ms` }}
                                >
                                    <div className={`h-1.5 bg-gradient-to-r ${style.gradient}`} />
                                    <CardContent className="p-5 flex flex-col justify-between h-full">
                                        <div>
                                            <div className="flex items-center justify-between gap-2 mb-3">
                                                <Badge className={cn("rounded-lg border-none px-2 py-0.5 font-black text-[8px] tracking-widest", style.badge)}>
                                                    {update.type?.toUpperCase()}
                                                </Badge>
                                                <span className="text-[9px] font-bold text-slate-300 flex items-center gap-1 shrink-0">
                                                    <Calendar className="h-3 w-3" />
                                                    {new Date(update.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                                </span>
                                            </div>
                                            <div className="flex items-start gap-3 mb-2">
                                                <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", style.iconBg)}>
                                                    <TypeIcon className="h-4 w-4" />
                                                </div>
                                                <h3 className="text-sm font-black text-slate-800 leading-tight group-hover:text-[#7C3AED] transition-colors">{update.title}</h3>
                                            </div>
                                            <p className="text-xs text-slate-500 font-bold leading-relaxed line-clamp-3">{update.description}</p>
                                        </div>
                                        <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-50">
                                            <span className="text-slate-400 font-bold text-[8px] tracking-widest uppercase">
                                                {update.target === 'GLOBAL' ? '🌐 All' : update.target}
                                            </span>
                                            <Button variant="ghost" className="text-[#7C3AED] font-black text-[9px] uppercase tracking-widest hover:bg-purple-50 px-2 h-7 rounded-lg gap-1">
                                                Got it <CheckCircle2 className="h-3 w-3 text-green-500" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })
                    ) : (
                        <div className="col-span-full py-20 flex flex-col items-center text-center px-10 bg-gradient-to-br from-slate-50 to-purple-50/30 rounded-[2rem] border-2 border-dashed border-slate-100">
                            <div className="h-20 w-20 rounded-full bg-white flex items-center justify-center text-slate-200 mb-4 shadow-inner">
                                <Megaphone className="h-10 w-10 opacity-30" />
                            </div>
                            <h4 className="font-black text-slate-600 mb-1">All Clear!</h4>
                            <p className="text-slate-400 font-bold text-xs">No new announcements at this time</p>
                        </div>
                    )}
                </div>

                {/* ─── End of Feed ─── */}
                {updates.length > 0 && (
                    <div className="py-8 flex flex-col items-center text-center">
                        <div className="h-1 w-12 rounded-full bg-slate-200 mb-3" />
                        <p className="text-slate-300 font-black text-[10px] uppercase tracking-[0.2em]">End of feed</p>
                    </div>
                )}
            </div>
        </ResidentLayout>
    );
};

export default PropertyUpdates;
