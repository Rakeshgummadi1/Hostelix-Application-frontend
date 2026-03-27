import React from "react";
import ResidentLayout from "@/Layouts/ResidentLayout";
import {
    Bed,
    Users,
    IndianRupee,
    AlertCircle,
    ChevronRight,
    ShieldCheck,
    Clock,
    Bell,
    Building2,
    ArrowRight,
    Loader2,
    MessageSquare,
    Sparkles,
    TrendingUp,
    CheckCircle2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/context/useAuthHook";
import { useNavigate } from "react-router-dom";
import residentService from "@/api/residentService";
import toast from "react-hot-toast";

/**
 * ResidentDashboard - Premium Tenant Home Screen
 * Bento-grid layout with unique visual identity
 */
const ResidentDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = React.useState(true);
    const [dashboardData, setDashboardData] = React.useState(null);

    const fetchDashboardData = React.useCallback(async () => {
        if (!user?.residentId) return;
        try {
            setLoading(true);
            const response = await residentService.getDashboardSummary(user.residentId);
            setDashboardData(response.data);
        } catch (error) {
            console.error("Dashboard Fetch Error:", error);
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    }, [user?.residentId]);

    React.useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    if (loading) {
        return (
            <ResidentLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                    <div className="relative">
                        <div className="h-16 w-16 rounded-full border-4 border-purple-100 border-t-[#7C3AED] animate-spin" />
                        <Sparkles className="h-5 w-5 text-[#7C3AED] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    </div>
                    <p className="text-slate-400 font-bold animate-pulse">Setting up your space...</p>
                </div>
            </ResidentLayout>
        );
    }

    const { stayInfo, paymentSummary, complaintSummary, latestAnnouncement, roommates } = dashboardData || {};

    return (
        <ResidentLayout>
            <div className="space-y-8 pb-12 text-left max-w-2xl mx-auto md:max-w-none">
                {/* ─── Hero Greeting ─── */}
                <section className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-indigo-700 p-8 md:p-10 text-white">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-1">
                            <Sparkles className="h-4 w-4 text-purple-200" />
                            <span className="text-[10px] font-black text-purple-200 uppercase tracking-[0.3em]">Welcome Back</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
                            Hey {user?.fullName?.split(' ')[0] || "Resident"}! 👋
                        </h2>
                        <div className="flex items-center gap-2 mt-3 text-purple-200">
                            <Building2 className="h-4 w-4" />
                            <span className="text-sm font-bold">{stayInfo?.hostelName || "Your Property"}</span>
                            <span className="text-purple-300">•</span>
                            <span className="text-sm font-bold">Room {stayInfo?.roomNumber}</span>
                        </div>
                    </div>
                </section>

                {/* ─── Bento Grid ─── */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                    {/* Stay Card — Spans 1 col, tall */}
                    <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] bg-white overflow-hidden group hover:shadow-xl transition-all duration-500 row-span-2">
                        <div className="h-2 bg-gradient-to-r from-[#7C3AED] to-indigo-400" />
                        <CardContent className="p-6 space-y-5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-purple-100">
                                        <Bed className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">My Room</p>
                                        <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{stayInfo?.roomNumber}</h3>
                                    </div>
                                </div>
                                <Badge className="bg-green-50 text-green-600 border-none rounded-xl px-3 py-1 font-black text-[9px] tracking-widest">
                                    ACTIVE
                                </Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-slate-50 p-4 rounded-2xl group-hover:bg-purple-50/50 transition-colors">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Floor</p>
                                    <p className="font-black text-slate-800">{stayInfo?.floorName || "—"}</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-2xl group-hover:bg-purple-50/50 transition-colors">
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Sharing</p>
                                    <p className="font-black text-slate-800">{stayInfo?.sharingType || "—"}</p>
                                </div>
                            </div>

                            {/* Roommates inline */}
                            <div className="pt-4 border-t border-slate-50 space-y-3">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                    <Users className="h-3.5 w-3.5 text-[#7C3AED]" /> Roommates
                                </p>
                                {roommates && roommates.length > 0 ? (
                                    <div className="space-y-2">
                                        {roommates.map((buddy, i) => (
                                            <div key={i} className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors">
                                                <Avatar className="h-9 w-9 ring-2 ring-purple-50">
                                                    <AvatarFallback className="bg-gradient-to-br from-purple-100 to-indigo-100 text-[#7C3AED] text-xs font-black">
                                                        {buddy.name.split(' ').map(n => n[0]).join('')}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-bold text-sm text-slate-700 leading-none">{buddy.name}</p>
                                                    <p className="text-[9px] font-bold text-slate-400 tracking-wider uppercase mt-0.5">{buddy.id}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs font-bold text-slate-300 italic">No roommates assigned</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Payment Status Card */}
                    <Card
                        onClick={() => navigate("/resident/payments")}
                        className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] bg-white overflow-hidden group hover:shadow-xl transition-all duration-500"
                    >
                        <div className={cn(
                            "h-2",
                            paymentSummary?.status === "PAID" ? "bg-gradient-to-r from-emerald-400 to-green-500" : "bg-gradient-to-r from-red-400 to-orange-400"
                        )} />
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={cn(
                                    "h-11 w-11 rounded-2xl flex items-center justify-center shadow-lg",
                                    paymentSummary?.status === "PAID"
                                        ? "bg-gradient-to-br from-emerald-400 to-green-500 text-white shadow-green-100"
                                        : "bg-gradient-to-br from-red-400 to-orange-400 text-white shadow-red-100"
                                )}>
                                    <IndianRupee className="h-5 w-5" />
                                </div>
                                <Badge className={cn(
                                    "rounded-xl border-none px-3 py-1 font-black text-[9px] tracking-widest",
                                    paymentSummary?.status === "PAID" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                                )}>
                                    {paymentSummary?.status || "PENDING"}
                                </Badge>
                            </div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Dues</p>
                            <h4 className="text-2xl font-black text-slate-800 tracking-tight">
                                {paymentSummary?.status === "PAID" ? "All Clear ✓" : `₹${paymentSummary?.amountDue || 0}`}
                            </h4>
                            {paymentSummary?.billingMonth && (
                                <p className="text-[10px] font-bold text-slate-300 mt-1 tracking-wider">{paymentSummary.billingMonth}</p>
                            )}
                            {paymentSummary?.status !== "PAID" && (
                                <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-slate-400">Due: {paymentSummary?.dueDate}</span>
                                    <span className="text-[10px] font-black text-[#7C3AED] uppercase tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all">
                                        Pay Now <ArrowRight className="h-3 w-3" />
                                    </span>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Support Tickets Card */}
                    <Card
                        onClick={() => navigate("/resident/complaints")}
                        className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] bg-white overflow-hidden group hover:shadow-xl transition-all duration-500"
                    >
                        <div className={cn(
                            "h-2",
                            complaintSummary?.activeCount > 0 ? "bg-gradient-to-r from-amber-400 to-yellow-400" : "bg-gradient-to-r from-emerald-300 to-teal-300"
                        )} />
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={cn(
                                    "h-11 w-11 rounded-2xl flex items-center justify-center shadow-lg",
                                    complaintSummary?.activeCount > 0
                                        ? "bg-gradient-to-br from-amber-400 to-yellow-500 text-white shadow-amber-100"
                                        : "bg-gradient-to-br from-emerald-400 to-teal-400 text-white shadow-emerald-100"
                                )}>
                                    <MessageSquare className="h-5 w-5" />
                                </div>
                                <Badge variant="outline" className="rounded-xl border-slate-100 text-slate-400 font-black text-[9px] px-3 py-1 tracking-widest">
                                    {complaintSummary?.latestTicketStatus || "CLEAN"}
                                </Badge>
                            </div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Tickets</p>
                            <h4 className="text-2xl font-black text-slate-800 tracking-tight">
                                {complaintSummary?.activeCount || 0} {complaintSummary?.activeCount === 1 ? 'Ticket' : 'Tickets'}
                            </h4>
                            <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-end">
                                <span className="text-[10px] font-black text-[#7C3AED] uppercase tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all">
                                    View All <ChevronRight className="h-3 w-3" />
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Announcement Card — Spans 2 cols on desktop */}
                    <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] bg-white overflow-hidden group hover:shadow-xl transition-all duration-500 md:col-span-2">
                        <div className="h-2 bg-gradient-to-r from-blue-400 via-[#7C3AED] to-pink-400" />
                        <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-400 to-[#7C3AED] flex items-center justify-center text-white shadow-lg shadow-blue-100">
                                        <Bell className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Latest Announcement</p>
                                        <h4 className="font-black text-slate-800 group-hover:text-[#7C3AED] transition-colors leading-tight">
                                            {latestAnnouncement?.title || "No New Announcements"}
                                        </h4>
                                    </div>
                                </div>
                                <Badge className={cn(
                                    "border-none font-black text-[9px] tracking-widest px-2 py-0.5 rounded-lg shrink-0",
                                    latestAnnouncement?.type === "ALERT" ? "bg-red-50 text-red-500" :
                                        latestAnnouncement?.type === "MAINTENANCE" ? "bg-slate-100 text-slate-500" :
                                            latestAnnouncement?.type === "PAYMENT" ? "bg-amber-50 text-amber-500" :
                                                "bg-blue-50 text-blue-500"
                                )}>
                                    {latestAnnouncement?.type || "INFO"}
                                </Badge>
                            </div>
                            <p className="text-sm text-slate-500 font-bold leading-relaxed line-clamp-2 mb-4">
                                {latestAnnouncement?.description || "Stay tuned for property updates and events."}
                            </p>
                            <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5" />
                                    {latestAnnouncement?.date ? new Date(latestAnnouncement.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : "Recently"}
                                </span>
                                <Button
                                    variant="ghost"
                                    onClick={() => navigate("/resident/announcements")}
                                    className="h-8 px-3 text-[#7C3AED] font-black gap-1 hover:bg-purple-50 rounded-xl transition-all uppercase text-[9px] tracking-widest"
                                >
                                    View All <ChevronRight className="h-3 w-3" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </ResidentLayout>
    );
};

export default ResidentDashboard;
