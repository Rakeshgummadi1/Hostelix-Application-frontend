import React, { useState, useEffect, useCallback } from "react";
import OwnerLayout from "@/Layouts/OwnerLayout";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    MessageSquare,
    Clock,
    CheckCircle2,
    AlertCircle,
    Search,
    MoreVertical,
    Wrench,
    Wifi,
    Utensils,
    Zap,
    Filter,
    ArrowRight,
    Loader2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { User, MapPin, FileText, Calendar, Tag, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";
import complaintService from "@/api/complaintService";
import { useAuth } from "@/context/useAuthHook";
import { useNavigate } from "react-router-dom";

/**
 * ComplaintManagement - Resident ticket tracking and resolution
 */
const ComplaintManagement = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ openTickets: 0, inProgress: 0, resolved: 0 });
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState(null);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    // Fetch initial data
    const fetchComplaints = useCallback(async () => {
        const targetHostelId = user?.hostelId;
        if (!targetHostelId) {
            console.log("Complaints: Waiting for property setup...");
            setLoading(false);
            return;
        }
        console.log("Complaints: Fetching for hostel", targetHostelId);
        setLoading(true);
        try {
            const params = {
                search: searchQuery || undefined,
                status: activeTab !== "all" ? activeTab.toUpperCase() : undefined,
                category: categoryFilter || undefined,
                page: 0,
                size: 50
            };

            // Fix for "active" tab mapping to "IN_PROGRESS"
            if (activeTab === "active") params.status = "IN_PROGRESS";

            const res = await complaintService.getHostelComplaints(targetHostelId, params);
            setComplaints(res.data?.content || []);

            // Also fetch stats
            const statsRes = await complaintService.getStats(targetHostelId);
            setStats(statsRes.data);
        } catch (error) {
            console.error("Fetch error:", error);
            toast.error("Failed to load complaints");
        } finally {
            setLoading(false);
        }
    }, [user?.id, user?.hostelId, searchQuery, activeTab, categoryFilter]);

    useEffect(() => {
        fetchComplaints();
    }, [fetchComplaints]);

    const handleUpdateStatus = async (id, status) => {
        try {
            await complaintService.updateStatus(id, status);
            toast.success(`Ticket moved to ${status.replace('_', ' ')}`);
            if (selectedComplaint?.complaintId === id) {
                setSelectedComplaint(prev => ({ ...prev, status }));
            }
            fetchComplaints(); // Refresh list and stats
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    const handleViewDetails = (complaint) => {
        setSelectedComplaint(complaint);
        setIsDetailsOpen(true);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "OPEN": return <Badge className="bg-red-50 text-red-600 border-red-100 font-bold rounded-lg px-2">Open</Badge>;
            case "IN_PROGRESS": return <Badge className="bg-blue-50 text-blue-600 border-blue-100 font-bold rounded-lg px-2">In Progress</Badge>;
            case "RESOLVED": return <Badge className="bg-green-50 text-green-600 border-green-100 font-bold rounded-lg px-2">Resolved</Badge>;
            default: return null;
        }
    };

    const getPriorityBadge = (priority) => {
        switch (priority) {
            case "HIGH": return <span className="text-[10px] font-black text-red-500 uppercase tracking-widest flex items-center gap-1"><AlertCircle className="h-3 w-3" /> High Priority</span>;
            case "MEDIUM": return <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-1"><Clock className="h-3 w-3" /> Medium</span>;
            case "LOW": return <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">Low</span>;
            default: return null;
        }
    };

    const getIcon = (category) => {
        switch (category) {
            case "MAINTENANCE": return { icon: Wrench, color: "text-red-500", bg: "bg-red-50" };
            case "WIFI": return { icon: Wifi, color: "text-blue-500", bg: "bg-blue-50" };
            case "FOOD": return { icon: Utensils, color: "text-amber-500", bg: "bg-amber-50" };
            case "ELECTRICAL": return { icon: Zap, color: "text-purple-500", bg: "bg-purple-50" };
            default: return { icon: MessageSquare, color: "text-slate-500", bg: "bg-slate-50" };
        }
    };

    // Guard: If no hostelId, show setup guide
    if (!user?.hostelId) {
        return (
            <OwnerLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
                    <div className="h-24 w-24 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                        <MessageSquare className="h-12 w-12 text-[#7C3AED]" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 mb-2">Complaint Center</h2>
                    <p className="text-slate-500 font-bold mb-8 max-w-md">
                        Please setup your property layout (floors and rooms) before you can start managing resident complaints.
                    </p>
                    <Button
                        onClick={() => navigate("/owner/pg")}
                        className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-8 h-12 rounded-2xl font-black shadow-lg shadow-purple-200 transition-all gap-2"
                    >
                        Setup PG Property <ArrowRight className="h-5 w-5" />
                    </Button>
                </div>
            </OwnerLayout>
        );
    }

    return (
        <OwnerLayout>
            <PageHeader
                title="Complaints"
                subtitle="Track and resolve resident tickets efficiently"
                action={
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="border-slate-200 text-slate-600 rounded-xl px-6 font-bold gap-2">
                                <Filter className="h-4 w-4" />
                                {categoryFilter ? categoryFilter : "Category Filter"}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="rounded-xl border-none shadow-2xl font-bold">
                            <DropdownMenuItem onClick={() => setCategoryFilter(null)}>All Categories</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setCategoryFilter("MAINTENANCE")}>Maintenance</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setCategoryFilter("FOOD")}>Food</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setCategoryFilter("WIFI")}>Wi-Fi</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setCategoryFilter("ELECTRICAL")}>Electrical</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                }
            />

            <div className="space-y-6 pb-10">
                {/* Search & Tabs */}
                <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)] rounded-[2.5rem] bg-white p-2">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <div className="flex flex-col lg:flex-row items-center justify-between p-4 gap-4">
                            <TabsList className="bg-slate-100/50 p-1 rounded-2xl h-12 border-none">
                                <TabsTrigger value="all" className="rounded-xl px-6 font-black text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-[#7C3AED] transition-all h-full">All Tickets</TabsTrigger>
                                <TabsTrigger value="open" className="rounded-xl px-6 font-black text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-red-500 transition-all h-full flex items-center gap-2">
                                    Open
                                    <span className="h-5 w-5 rounded-lg bg-red-100 text-red-600 flex items-center justify-center text-[10px]">{stats.openTickets}</span>
                                </TabsTrigger>
                                <TabsTrigger value="active" className="rounded-xl px-6 font-black text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-blue-500 transition-all h-full">In Progress</TabsTrigger>
                                <TabsTrigger value="resolved" className="rounded-xl px-6 font-black text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-green-500 transition-all h-full">Resolved</TabsTrigger>
                            </TabsList>

                            <div className="relative w-full lg:max-w-xs">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    placeholder="Search by ID or name..."
                                    className="pl-11 h-12 rounded-2xl border-none bg-slate-50 focus:ring-purple-100 transition-all font-semibold"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        <TabsContent value={activeTab} className="mt-0">
                            <div className="grid grid-cols-1 gap-4 p-4 lg:p-6">
                                {loading ? (
                                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                                        <Loader2 className="h-8 w-8 animate-spin mb-2" />
                                        <p className="font-bold">Syncing tickets...</p>
                                    </div>
                                ) : (
                                    complaints.length > 0 ? (
                                        complaints.map((item) => {
                                            const { icon: Icon, color, bg } = getIcon(item.type);
                                            return (
                                                <Card key={item.complaintId} className="border-none shadow-sm hover:shadow-[0_15px_45px_rgba(0,0,0,0.05)] transition-all duration-300 rounded-[2rem] bg-white group border-l-4 border-l-transparent hover:border-l-[#7C3AED]">
                                                    <CardContent className="p-6">
                                                        <div className="flex flex-col lg:flex-row gap-6">
                                                            {/* Left Profile Info */}
                                                            <div className="flex items-center gap-4 min-w-[200px]">
                                                                <Avatar className="h-14 w-14 rounded-3xl ring-4 ring-slate-50">
                                                                    <AvatarFallback className="bg-purple-100 text-[#7C3AED] font-black">{(item.residentName || "RA").substring(0, 2).toUpperCase()}</AvatarFallback>
                                                                </Avatar>
                                                                <div className="text-left">
                                                                    <p className="font-black text-slate-800 leading-none mb-1">{item.residentName}</p>
                                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Room {item.roomNumber}</p>
                                                                </div>
                                                            </div>

                                                            {/* Middle Content */}
                                                            <div className="flex-1 text-left">
                                                                <div className="flex items-center gap-3 mb-2">
                                                                    <div className={`p-1.5 rounded-lg ${bg}`}>
                                                                        <Icon className={`h-4 w-4 ${color}`} />
                                                                    </div>
                                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{item.type}</span>
                                                                    <span className="text-slate-200">•</span>
                                                                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{item.ticketId}</span>
                                                                </div>
                                                                <h3 className="text-lg font-black text-slate-800 mb-1">{item.title}</h3>
                                                                <p className="text-sm text-slate-500 font-semibold leading-relaxed line-clamp-1">{item.description}</p>
                                                            </div>

                                                            {/* Right Status Info */}
                                                            <div className="flex items-center justify-between lg:justify-end lg:flex-col lg:items-end gap-3 min-w-[150px]">
                                                                <div className="flex flex-col lg:items-end gap-1">
                                                                    {getPriorityBadge(item.priority)}
                                                                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                                                                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : "No Date"}
                                                                    </p>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                    {getStatusBadge(item.status)}
                                                                    <DropdownMenu>
                                                                        <DropdownMenuTrigger asChild>
                                                                            <Button variant="ghost" className="h-9 w-9 p-0 rounded-xl text-slate-300 hover:text-slate-600">
                                                                                <MoreVertical className="h-5 w-5" />
                                                                            </Button>
                                                                        </DropdownMenuTrigger>
                                                                        <DropdownMenuContent align="end" className="rounded-2xl border-none shadow-2xl font-bold min-w-[160px]">
                                                                            <DropdownMenuItem
                                                                                onClick={() => handleViewDetails(item)}
                                                                                className="rounded-xl px-4 py-2 cursor-pointer focus:bg-purple-50 focus:text-[#7C3AED]"
                                                                            >
                                                                                View Details
                                                                            </DropdownMenuItem>
                                                                            {item.status !== "RESOLVED" && (
                                                                                <>
                                                                                    {item.status === "OPEN" && (
                                                                                        <DropdownMenuItem
                                                                                            onClick={() => handleUpdateStatus(item.complaintId, "IN_PROGRESS")}
                                                                                            className="rounded-xl px-4 py-2 cursor-pointer focus:bg-blue-50 focus:text-blue-600"
                                                                                        >
                                                                                            Move to Progress
                                                                                        </DropdownMenuItem>
                                                                                    )}
                                                                                    <DropdownMenuItem
                                                                                        onClick={() => handleUpdateStatus(item.complaintId, "RESOLVED")}
                                                                                        className="rounded-xl px-4 py-2 cursor-pointer focus:bg-green-50 focus:text-green-600"
                                                                                    >
                                                                                        Mark Resolved
                                                                                    </DropdownMenuItem>
                                                                                </>
                                                                            )}
                                                                        </DropdownMenuContent>
                                                                    </DropdownMenu>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            );
                                        })
                                    ) : (
                                        <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-100">
                                            <p className="font-black text-slate-400">No tickets found in this category.</p>
                                        </div>
                                    )
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                </Card>

                {/* Categories Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className="bg-white border-none shadow-sm rounded-3xl p-6 text-center hover:scale-[1.05] transition-all cursor-pointer">
                        <div className="h-10 w-10 bg-red-50 text-red-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                            <Wrench className="h-5 w-5" />
                        </div>
                        <p className="font-black text-slate-800 text-base">{stats.openTickets}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Open Tickets</p>
                    </Card>
                    <Card className="bg-white border-none shadow-sm rounded-3xl p-6 text-center hover:scale-[1.05] transition-all cursor-pointer">
                        <div className="h-10 w-10 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                            <Clock className="h-5 w-5" />
                        </div>
                        <p className="font-black text-slate-800 text-base">{stats.inProgress}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">In Progress</p>
                    </Card>
                    <Card className="bg-white border-none shadow-sm rounded-3xl p-6 text-center hover:scale-[1.05] transition-all cursor-pointer">
                        <div className="h-10 w-10 bg-green-50 text-green-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                            <CheckCircle2 className="h-5 w-5" />
                        </div>
                        <p className="font-black text-slate-800 text-base">{stats.resolved}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Resolved</p>
                    </Card>
                    <Card className="bg-white border-none shadow-sm rounded-3xl p-6 text-center hover:scale-[1.05] transition-all cursor-pointer">
                        <div className="h-10 w-10 bg-purple-50 text-purple-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                            <MessageSquare className="h-5 w-5" />
                        </div>
                        <p className="font-black text-slate-800 text-base">{stats.openTickets + stats.inProgress + stats.resolved}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total Lifetime</p>
                    </Card>
                </div>
            </div>

            {/* View Details Modal */}
            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="max-w-[90vw] md:max-w-xl rounded-[2.5rem] p-0 border-none shadow-2xl overflow-hidden flex flex-col text-left gap-0 font-sans">
                    {selectedComplaint && (
                        <>
                            <div className="bg-gradient-to-br from-[#7C3AED] to-indigo-600 px-8 pt-10 pb-6 text-white relative">
                                <div className="space-y-1 text-left">
                                    <div className="flex items-center gap-3 mb-2">
                                        <Badge className="bg-white/20 text-white border-none hover:bg-white/30 backdrop-blur-sm">
                                            {selectedComplaint.ticketId}
                                        </Badge>
                                        {getStatusBadge(selectedComplaint.status)}
                                    </div>
                                    <DialogTitle className="text-2xl md:text-3xl font-black">{selectedComplaint.title}</DialogTitle>
                                    <DialogDescription className="text-purple-100 font-bold">
                                        Submitted by {selectedComplaint.residentName} • Room {selectedComplaint.roomNumber}
                                    </DialogDescription>
                                </div>
                                <MessageSquare className="absolute top-10 right-8 h-12 w-12 opacity-20" />
                            </div>
                            <div className="px-8 pt-6 pb-8 space-y-8 bg-white overflow-y-auto max-h-[60vh] custom-scrollbar flex-1">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1.5">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <Tag className="h-3 w-3" /> Category
                                        </p>
                                        <p className="font-extrabold text-slate-700">{selectedComplaint.type}</p>
                                    </div>
                                    <div className="space-y-1.5">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <ShieldAlert className="h-3 w-3" /> Priority
                                        </p>
                                        <div>{getPriorityBadge(selectedComplaint.priority)}</div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <Calendar className="h-3 w-3" /> Date Filed
                                        </p>
                                        <p className="font-extrabold text-slate-700">
                                            {selectedComplaint.createdAt ? new Date(selectedComplaint.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) : "N/A"}
                                        </p>
                                    </div>
                                    <div className="space-y-1.5">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <MapPin className="h-3 w-3" /> Location
                                        </p>
                                        <p className="font-extrabold text-slate-700">Room {selectedComplaint.roomNumber}</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        <FileText className="h-3 w-3" /> Internal Description
                                    </p>
                                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                                        <p className="text-sm text-slate-600 font-bold leading-relaxed whitespace-pre-wrap">
                                            {selectedComplaint.description}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col md:flex-row gap-3 pt-2">
                                    {selectedComplaint.status === "OPEN" && (
                                        <Button
                                            onClick={() => handleUpdateStatus(selectedComplaint.complaintId, "IN_PROGRESS")}
                                            className="flex-1 h-12 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-black shadow-lg shadow-blue-100"
                                        >
                                            Process Ticket
                                        </Button>
                                    )}
                                    {selectedComplaint.status !== "RESOLVED" && (
                                        <Button
                                            onClick={() => handleUpdateStatus(selectedComplaint.complaintId, "RESOLVED")}
                                            className="flex-1 h-12 rounded-xl bg-green-500 hover:bg-green-600 text-white font-black shadow-lg shadow-emerald-100"
                                        >
                                            Mark Resolved
                                        </Button>
                                    )}
                                    <Button
                                        variant="outline"
                                        onClick={() => setIsDetailsOpen(false)}
                                        className="h-12 px-6 rounded-xl border-slate-100 font-black text-slate-500 hover:bg-slate-50"
                                    >
                                        Close
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </OwnerLayout>
    );
};

export default ComplaintManagement;
