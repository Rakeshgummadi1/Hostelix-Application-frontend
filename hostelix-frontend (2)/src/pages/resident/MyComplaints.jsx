import React, { useState, useEffect, useCallback } from "react";
import ResidentLayout from "@/Layouts/ResidentLayout";
import {
    MessageSquare,
    Plus,
    Clock,
    CheckCircle2,
    AlertCircle,
    Wrench,
    Wifi,
    Utensils,
    Zap,
    MoreVertical,
    Loader2,
    ShieldCheck,
    Send,
    ChevronRight
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import toast from "react-hot-toast";
import complaintService from "@/api/complaintService";
import { useAuth } from "@/context/useAuthHook";
import { cn } from "@/lib/utils";

/**
 * MyComplaints - Premium support ticket interface
 */
const MyComplaints = () => {
    const { user } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [formData, setFormData] = useState({ title: "", description: "", type: "MAINTENANCE", priority: "MEDIUM" });

    const fetchMyComplaints = useCallback(async () => {
        if (!user?.id) { setLoading(false); return; }
        const targetResidentId = user.residentId || user.id;
        setLoading(true);
        try {
            const res = await complaintService.getResidentHistory(targetResidentId);
            setComplaints(res.data?.content || res.data || []);
        } catch (error) {
            console.error("MyComplaints: Fetch failed:", error);
            toast.error("Failed to load your tickets");
        } finally {
            setLoading(false);
        }
    }, [user?.id, user?.residentId, user?.role]);

    useEffect(() => { fetchMyComplaints(); }, [fetchMyComplaints]);

    const handleRaiseTicket = async () => {
        if (!formData.title || !formData.description) { toast.error("Please fill in all fields"); return; }
        try {
            await complaintService.raiseTicket(user.residentId, { ...formData, hostelId: user.hostelId || 1 });
            toast.success('Ticket Raised! Owner will be notified.');
            setIsDialogOpen(false);
            setFormData({ title: "", description: "", type: "MAINTENANCE", priority: "MEDIUM" });
            fetchMyComplaints();
        } catch (error) {
            toast.error("Failed to submit ticket");
        }
    };

    const getIcon = (cat) => {
        switch (cat) {
            case "MAINTENANCE": return Wrench;
            case "WIFI": return Wifi;
            case "FOOD": return Utensils;
            case "ELECTRICAL": return Zap;
            default: return MessageSquare;
        }
    };

    const getStatusStyle = (status) => {
        switch (status?.toUpperCase()) {
            case "RESOLVED": return { bg: "bg-emerald-50", text: "text-emerald-600", accent: "from-emerald-400 to-green-500", dot: "bg-emerald-400" };
            case "IN_PROGRESS": return { bg: "bg-blue-50", text: "text-blue-600", accent: "from-blue-400 to-indigo-500", dot: "bg-blue-400" };
            default: return { bg: "bg-amber-50", text: "text-amber-600", accent: "from-amber-400 to-orange-500", dot: "bg-amber-400" };
        }
    };

    const activeCount = complaints.filter(c => c.status !== "RESOLVED").length;
    const resolvedCount = complaints.filter(c => c.status === "RESOLVED").length;

    return (
        <ResidentLayout>
            <div className="space-y-8 pb-12 text-left max-w-2xl mx-auto md:max-w-none">
                {/* ─── Header ─── */}
                <div className="flex items-start justify-between">
                    <div>
                        <h2 className="text-3xl font-black text-slate-800 tracking-tight">Support</h2>
                        <p className="text-slate-400 font-bold text-sm mt-1">Issue tracking & resolution</p>
                    </div>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="h-12 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-indigo-500 hover:from-[#6D28D9] hover:to-indigo-600 text-white shadow-lg shadow-purple-100 gap-2 px-6 font-black transition-all duration-300 hover:scale-[1.02] active:scale-95">
                                <Plus className="h-5 w-5" /> New Ticket
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-[90vw] md:max-w-md max-h-[90vh] rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden flex flex-col text-left">
                            <div className="bg-gradient-to-br from-[#7C3AED] to-indigo-600 p-8 text-white relative">
                                <DialogHeader>
                                    <DialogTitle className="text-2xl font-black">Raise a Ticket</DialogTitle>
                                    <DialogDescription className="text-purple-100 font-bold">Owner will respond to your request shortly.</DialogDescription>
                                </DialogHeader>
                                <Send className="absolute top-8 right-8 h-12 w-12 opacity-10" />
                            </div>
                            <div className="p-8 space-y-5 bg-white overflow-y-auto flex-1">
                                <div className="space-y-2">
                                    <label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Category</label>
                                    <Select value={formData.type} onValueChange={(val) => setFormData(prev => ({ ...prev, type: val }))}>
                                        <SelectTrigger className="rounded-xl border-slate-100 h-11 font-bold"><SelectValue /></SelectTrigger>
                                        <SelectContent className="rounded-xl border-none shadow-2xl font-bold">
                                            <SelectItem value="MAINTENANCE">🔧 Maintenance</SelectItem>
                                            <SelectItem value="FOOD">🍽️ Food Quality</SelectItem>
                                            <SelectItem value="WIFI">📶 WiFi / Connectivity</SelectItem>
                                            <SelectItem value="ELECTRICAL">⚡ Electrical</SelectItem>
                                            <SelectItem value="OTHER">📋 Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Priority</label>
                                    <Select value={formData.priority} onValueChange={(val) => setFormData(prev => ({ ...prev, priority: val }))}>
                                        <SelectTrigger className="rounded-xl border-slate-100 h-11 font-bold"><SelectValue /></SelectTrigger>
                                        <SelectContent className="rounded-xl border-none shadow-2xl font-bold">
                                            <SelectItem value="HIGH">🔴 High Priority</SelectItem>
                                            <SelectItem value="MEDIUM">🟡 Medium</SelectItem>
                                            <SelectItem value="LOW">🟢 Low</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Short Title</label>
                                    <Input placeholder="e.g. Broken Fan in Room 102" className="rounded-xl border-slate-100 h-11 font-bold" value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Details</label>
                                    <Textarea placeholder="Describe your issue..." className="rounded-2xl border-slate-100 min-h-[100px] font-bold text-sm resize-none" value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} />
                                </div>
                                <Button onClick={handleRaiseTicket} className="w-full h-14 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-indigo-500 text-white font-black shadow-lg shadow-purple-100 mt-4">
                                    Submit Ticket
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* ─── Quick Stats ─── */}
                <div className="grid grid-cols-2 gap-4">
                    <Card className="border-none shadow-sm rounded-[1.5rem] bg-gradient-to-br from-amber-50 to-orange-50 overflow-hidden">
                        <CardContent className="p-5 flex items-center gap-4">
                            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center text-white shadow-lg shadow-amber-100">
                                <Clock className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-amber-600/60 uppercase tracking-widest">Active</p>
                                <p className="text-2xl font-black text-amber-700 tracking-tight">{activeCount}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="border-none shadow-sm rounded-[1.5rem] bg-gradient-to-br from-emerald-50 to-green-50 overflow-hidden">
                        <CardContent className="p-5 flex items-center gap-4">
                            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center text-white shadow-lg shadow-emerald-100">
                                <CheckCircle2 className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-emerald-600/60 uppercase tracking-widest">Resolved</p>
                                <p className="text-2xl font-black text-emerald-700 tracking-tight">{resolvedCount}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* ─── Tickets List ─── */}
                <div className="space-y-4">
                    <h3 className="text-lg font-black text-slate-800 ml-1 flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-[#7C3AED]" /> Your Tickets
                    </h3>
                    <div className="space-y-4">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                                <Loader2 className="h-8 w-8 animate-spin mb-3" />
                                <p className="font-bold text-xs uppercase tracking-widest">Loading tickets...</p>
                            </div>
                        ) : complaints.length > 0 ? (
                            complaints.map((item, idx) => {
                                const Icon = getIcon(item.type);
                                const style = getStatusStyle(item.status);
                                return (
                                    <Card key={item.complaintId} className="border-none shadow-[0_4px_20px_rgb(0,0,0,0.03)] rounded-[1.5rem] bg-white group overflow-hidden hover:shadow-lg transition-all duration-300"
                                        style={{ animationDelay: `${idx * 60}ms` }}
                                    >
                                        <div className={`h-1.5 bg-gradient-to-r ${style.accent}`} />
                                        <CardContent className="p-5">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex gap-4 min-w-0 flex-1">
                                                    <div className={cn(
                                                        "h-11 w-11 rounded-2xl flex items-center justify-center shrink-0",
                                                        style.bg, style.text
                                                    )}>
                                                        <Icon className="h-5 w-5" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                            <Badge variant="outline" className="rounded-lg border-slate-100 text-[#7C3AED] font-black text-[8px] uppercase tracking-widest px-2">{item.type}</Badge>
                                                            {item.priority === "HIGH" && <AlertCircle className="h-3 w-3 text-red-500 shrink-0" />}
                                                        </div>
                                                        <h4 className="font-black text-slate-800 text-sm leading-tight truncate">{item.title}</h4>
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <Clock className="h-3 w-3 text-slate-300 shrink-0" />
                                                            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">
                                                                {new Date(item.raisedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex flex-col items-end gap-2 shrink-0">
                                                    <Badge className={cn("rounded-xl border-none px-3 py-1 font-black text-[9px] tracking-widest", style.bg, style.text)}>
                                                        {item.status?.toUpperCase()}
                                                    </Badge>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-300">
                                                                <MoreVertical className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end" className="rounded-xl border-none shadow-2xl font-bold">
                                                            <DropdownMenuItem className="focus:bg-purple-50 focus:text-[#7C3AED]">View Details</DropdownMenuItem>
                                                            {item.resolutionNotes && <DropdownMenuItem className="focus:bg-green-50 focus:text-green-600">View Feedback</DropdownMenuItem>}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })
                        ) : (
                            <div className="text-center py-16 bg-slate-50/50 rounded-[2rem] border-2 border-dashed border-slate-100">
                                <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle2 className="h-8 w-8 text-emerald-300" />
                                </div>
                                <p className="font-black text-slate-600 text-sm">All Clear!</p>
                                <p className="text-xs font-bold text-slate-400 mt-1">No active tickets at the moment</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* ─── Support Policy Banner ─── */}
                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 text-white shadow-xl">
                    <div className="absolute top-0 right-0 w-60 h-60 bg-[#7C3AED]/10 rounded-full -translate-y-1/3 translate-x-1/3 blur-3xl" />
                    <div className="relative z-10 flex items-start gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                            <ShieldCheck className="h-6 w-6 text-emerald-400" />
                        </div>
                        <div>
                            <h4 className="text-lg font-black mb-1">Owner Commitment</h4>
                            <p className="text-slate-400 font-bold text-xs leading-relaxed">
                                All high-priority tickets are addressed within 24 hours. Maintenance visiting hours: 10 AM - 6 PM.
                            </p>
                            <Button className="mt-4 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-black rounded-xl text-[10px] tracking-widest h-10 px-6 uppercase border border-white/10">
                                Emergency Contact
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </ResidentLayout>
    );
};

export default MyComplaints;
