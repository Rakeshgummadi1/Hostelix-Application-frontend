import React, { useState, useEffect, useCallback } from "react";
import ResidentLayout from "@/Layouts/ResidentLayout";
import {
    User,
    UserCircle2,
    QrCode,
    LogOut,
    Settings,
    ChevronRight,
    ShieldCheck,
    MapPin,
    Phone,
    Mail,
    Edit2,
    Calendar,
    Building2,
    Bed,
    Droplets,
    CreditCard,
    HelpCircle,
    Bell,
    Lock,
    Moon,
    Globe,
    FileText,
    Info,
    Loader2,
    Sparkles,
    Fingerprint
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuthHook";
import residentService from "@/api/residentService";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

const ResidentProfile = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchProfile = useCallback(async () => {
        if (!user?.residentId) { setLoading(false); return; }
        try {
            setLoading(true);
            const response = await residentService.getProfile(user.residentId);
            setProfileData(response.data);
        } catch (error) {
            console.error("Profile fetch error:", error);
            // Silently fallback to auth context data
        } finally {
            setLoading(false);
        }
    }, [user?.residentId]);

    useEffect(() => { fetchProfile(); }, [fetchProfile]);

    // API data with auth-context fallback
    const userData = {
        name: profileData?.fullName || user?.fullName || "Resident",
        id: profileData?.residentId || user?.residentId || "---",
        room: profileData?.roomNumber || user?.roomNumber || "---",
        floor: profileData?.floorName || user?.floorName || "---",
        phone: profileData?.phone || user?.phone || "+91 XXXXX XXXXX",
        email: profileData?.email || user?.email || "---",
        aadhar: profileData?.aadharNumber || "XXXX XXXX XXXX",
        checkIn: profileData?.joiningDate || "---",
        hostel: profileData?.hostelName || user?.hostelName || "---",
        sharing: profileData?.sharingType || user?.sharingType || "---",
        monthlyRent: profileData?.monthlyRent || user?.monthlyFees || "---",
        location: profileData?.hostelLocation || "---",
    };

    const handleLogout = () => {
        logout();
        toast.promise(
            new Promise(resolve => setTimeout(resolve, 1000)),
            { loading: 'Logging out...', success: 'Logged out!', error: 'Logout failed' }
        ).then(() => navigate("/login"));
    };

    if (loading) {
        return (
            <ResidentLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                    <div className="relative">
                        <div className="h-16 w-16 rounded-full border-4 border-purple-100 border-t-[#7C3AED] animate-spin" />
                        <Sparkles className="h-5 w-5 text-[#7C3AED] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    </div>
                    <p className="text-slate-400 font-bold animate-pulse">Loading your profile...</p>
                </div>
            </ResidentLayout>
        );
    }

    return (
        <ResidentLayout>
            <div className="space-y-6 pb-16 text-left max-w-2xl mx-auto md:max-w-none">

                {/* ═══════════════════════════════════════════
                    SECTION 1 — Profile Header (Compact)
                ═══════════════════════════════════════════ */}
                <div className="flex items-center gap-5 p-6 bg-white rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
                    <div className="relative shrink-0">
                        <Avatar className="h-20 w-20 border-3 border-purple-100 shadow-lg ring-4 ring-purple-50/50">
                            <AvatarFallback className="text-2xl font-black bg-gradient-to-br from-[#7C3AED] to-indigo-500 text-white">
                                {userData.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                        </Avatar>
                        <button className="absolute -bottom-1 -right-1 h-8 w-8 rounded-xl bg-white text-[#7C3AED] shadow-md border border-purple-100 flex items-center justify-center hover:bg-purple-50 transition-all cursor-pointer">
                            <Edit2 className="h-3.5 w-3.5" />
                        </button>
                    </div>
                    <div className="flex-1 min-w-0">
                        <h2 className="text-xl font-black text-slate-800 tracking-tight truncate">{userData.name}</h2>
                        <p className="text-slate-400 text-xs font-bold mt-0.5">{userData.email}</p>
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <Badge className="bg-purple-50 text-[#7C3AED] border-none rounded-lg px-2 py-0.5 font-black text-[9px] tracking-widest">
                                ID: {userData.id}
                            </Badge>
                            <Badge className="bg-emerald-50 text-emerald-600 border-none rounded-lg px-2 py-0.5 font-black text-[9px] tracking-widest flex items-center gap-1">
                                <ShieldCheck className="h-3 w-3" /> VERIFIED
                            </Badge>
                        </div>
                    </div>
                </div>

                {/* ═══════════════════════════════════════════
                    SECTION 2 — Digital ID Pass (Compact)
                ═══════════════════════════════════════════ */}
                <div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1 mb-3">Digital ID</h3>
                    <Card className="border-none shadow-[0_12px_40px_-10px_rgba(30,41,59,0.12)] rounded-[1.5rem] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-[#7C3AED]/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl" />
                        <CardContent className="p-5 relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2.5">
                                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#7C3AED] to-indigo-500 flex items-center justify-center text-white font-black text-sm shadow-lg">P</div>
                                    <div>
                                        <h4 className="font-black text-xs leading-none">PG Manager</h4>
                                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Resident Pass</p>
                                    </div>
                                </div>
                                <QrCode className="h-8 w-8 text-white/20" />
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                    <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest mb-0.5">Room</p>
                                    <p className="font-black text-sm">{userData.room}</p>
                                </div>
                                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                    <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest mb-0.5">Floor</p>
                                    <p className="font-black text-sm">{userData.floor}</p>
                                </div>
                                <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                    <p className="text-slate-500 text-[8px] font-black uppercase tracking-widest mb-0.5">Since</p>
                                    <p className="font-black text-sm">{userData.checkIn}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ═══════════════════════════════════════════
                    SECTION 3 — Stay Information
                ═══════════════════════════════════════════ */}
                <div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1 mb-3">Stay Details</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { icon: Building2, label: "Property", value: userData.hostel, color: "from-[#7C3AED] to-indigo-500" },
                            { icon: Bed, label: "Sharing", value: userData.sharing, color: "from-blue-500 to-cyan-500" },
                            { icon: CreditCard, label: "Monthly Rent", value: `₹${userData.monthlyRent}`, color: "from-emerald-500 to-green-500" },
                            { icon: Fingerprint, label: "Aadhar", value: userData.aadhar, color: "from-rose-500 to-pink-500" },
                        ].map((item, i) => (
                            <Card key={i} className="border-none shadow-[0_4px_20px_rgb(0,0,0,0.03)] rounded-[1.25rem] bg-white overflow-hidden">
                                <CardContent className="p-4 flex items-center gap-3">
                                    <div className={cn("h-10 w-10 rounded-xl bg-gradient-to-br flex items-center justify-center text-white shrink-0 shadow-sm", item.color)}>
                                        <item.icon className="h-4 w-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest">{item.label}</p>
                                        <p className="font-bold text-sm text-slate-700 truncate">{item.value}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* ═══════════════════════════════════════════
                    SECTION 4 — Contact Information
                ═══════════════════════════════════════════ */}
                <div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1 mb-3">Contact Info</h3>
                    <Card className="border-none shadow-[0_4px_20px_rgb(0,0,0,0.03)] rounded-[1.25rem] bg-white overflow-hidden">
                        <CardContent className="p-0">
                            <div className="divide-y divide-slate-50">
                                {[
                                    { icon: Phone, color: "bg-blue-50 text-blue-500", label: "Phone", value: userData.phone },
                                    { icon: Mail, color: "bg-amber-50 text-amber-500", label: "Email", value: userData.email },
                                    { icon: MapPin, color: "bg-rose-50 text-rose-500", label: "Location", value: userData.location },
                                ].map((item, i) => (
                                    <div key={i} className="px-5 py-4 flex items-center gap-3.5 hover:bg-slate-50/50 transition-colors">
                                        <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", item.color)}>
                                            <item.icon className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest">{item.label}</p>
                                            <p className="font-bold text-sm text-slate-700 truncate">{item.value}</p>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-slate-200 shrink-0" />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ═══════════════════════════════════════════
                    SECTION 5 — Quick Actions
                ═══════════════════════════════════════════ */}
                <div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1 mb-3">Quick Actions</h3>
                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { icon: CreditCard, label: "Payments", path: "/resident/payments", color: "text-emerald-500 bg-emerald-50" },
                            { icon: HelpCircle, label: "Support", path: "/resident/complaints", color: "text-amber-500 bg-amber-50" },
                            { icon: Bell, label: "Notices", path: "/resident/announcements", color: "text-blue-500 bg-blue-50" },
                        ].map((item, i) => (
                            <Card
                                key={i}
                                onClick={() => navigate(item.path)}
                                className="border-none shadow-[0_4px_20px_rgb(0,0,0,0.03)] rounded-[1.25rem] bg-white overflow-hidden cursor-pointer hover:shadow-md transition-all duration-300 group"
                            >
                                <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                                    <div className={cn("h-11 w-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", item.color)}>
                                        <item.icon className="h-5 w-5" />
                                    </div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.label}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* ═══════════════════════════════════════════
                    SECTION 6 — Preferences & Settings
                ═══════════════════════════════════════════ */}
                <div>
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1 mb-3">Settings</h3>
                    <Card className="border-none shadow-[0_4px_20px_rgb(0,0,0,0.03)] rounded-[1.25rem] bg-white overflow-hidden">
                        <CardContent className="p-0">
                            <div className="divide-y divide-slate-50">
                                {[
                                    { icon: Lock, label: "Change Password", subtitle: "Update your credentials", color: "bg-slate-100 text-slate-500" },
                                    { icon: Bell, label: "Notifications", subtitle: "Manage alerts & reminders", color: "bg-purple-50 text-[#7C3AED]" },
                                    { icon: Globe, label: "Language", subtitle: "English (India)", color: "bg-blue-50 text-blue-500" },
                                    { icon: FileText, label: "Terms & Policies", subtitle: "Read legal documents", color: "bg-slate-50 text-slate-400" },
                                    { icon: Info, label: "About", subtitle: "HMS Tenant App v2.4.0", color: "bg-slate-50 text-slate-400" },
                                ].map((item, i) => (
                                    <button
                                        key={i}
                                        className="w-full px-5 py-4 flex items-center gap-3.5 hover:bg-slate-50/50 transition-colors cursor-pointer text-left"
                                    >
                                        <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", item.color)}>
                                            <item.icon className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-sm text-slate-700">{item.label}</p>
                                            <p className="text-[10px] font-bold text-slate-400 mt-0.5">{item.subtitle}</p>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-slate-200 shrink-0" />
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ═══════════════════════════════════════════
                    SECTION 7 — Sign Out
                ═══════════════════════════════════════════ */}
                <Button
                    onClick={handleLogout}
                    variant="ghost"
                    className="w-full h-14 rounded-[1.25rem] bg-red-50 border-none justify-center gap-3 hover:bg-red-100 transition-all font-black text-red-500 text-sm"
                >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                </Button>

            </div>
        </ResidentLayout>
    );
};

export default ResidentProfile;
