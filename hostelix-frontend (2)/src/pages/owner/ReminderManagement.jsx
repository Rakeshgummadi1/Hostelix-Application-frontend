import React, { useState } from "react";
import OwnerLayout from "@/Layouts/OwnerLayout";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    BellRing,
    Send,
    Calendar,
    Users,
    Clock,
    Trash2,
    MoreVertical,
    Megaphone,
    AlertTriangle,
    Info,
    ChevronRight,
    CreditCard,
    Loader2,
    ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/useAuthHook";
import announcementService from "@/api/announcementService";
import hostelService from "@/api/hostelService";
import residentService from "@/api/residentService";
import toast from "react-hot-toast";

/**
 * ReminderManagement - Global broadcasts and custom alerts
 */
const ReminderManagement = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [announcements, setAnnouncements] = useState([]);

    // Form State
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [type, setType] = useState("INFO");
    const [target, setTarget] = useState("GLOBAL");
    const [floorId, setFloorId] = useState("");
    const [roomId, setRoomId] = useState("");
    const [residentId, setResidentId] = useState("");

    // Dynamic Data for Selects
    const [floors, setFloors] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [residents, setResidents] = useState([]);

    const fetchHistory = React.useCallback(async () => {
        const hId = user?.hostelId;
        if (!hId) return;
        try {
            setHistoryLoading(true);
            const response = await announcementService.getHostelAnnouncements(hId);
            setAnnouncements(response.data || []);
        } catch (error) {
            console.error("Fetch History Error:", error);
            toast.error("Failed to load history");
        } finally {
            setHistoryLoading(false);
        }
    }, [user?.hostelId]);

    const fetchFloors = React.useCallback(async () => {
        const hId = user?.hostelId;
        if (!hId) return;
        try {
            const response = await hostelService.getHostelConfig(hId);
            setFloors(response.data?.floors || []);
        } catch (error) {
            console.error("Fetch Floors Error:", error);
        }
    }, [user?.hostelId]);

    React.useEffect(() => {
        fetchHistory();
        fetchFloors();
    }, [fetchHistory, fetchFloors]);

    // Cascade: Floor -> Rooms
    React.useEffect(() => {
        if (floorId && floors.length > 0) {
            const selectedFloor = floors.find(f => f.floorId.toString() === floorId);
            setRooms(selectedFloor?.rooms || []);
            setRoomId(""); // Reset room when floor changes
        } else {
            setRooms([]);
        }
    }, [floorId, floors]);

    // Cascade: Room -> Residents
    React.useEffect(() => {
        const fetchResidents = async () => {
            if (target === 'RESIDENT' && (roomId || floorId)) {
                try {
                    const params = {
                        hostelId: user?.hostelId,
                        floorId: floorId || null,
                        roomId: roomId || null
                    };
                    const response = await residentService.searchResidents(params);
                    setResidents(response.data || []);
                } catch (error) {
                    console.error("Fetch Residents Error:", error);
                }
            } else {
                setResidents([]);
            }
        };

        fetchResidents();
    }, [roomId, floorId, target, user?.hostelId]);

    const handleSend = async () => {
        const hId = user?.hostelId;
        if (!hId) {
            toast.error("Property session missing. Please setup your property.");
            return;
        }

        if (!title.trim() || !description.trim()) {
            toast.error("Title and description are required");
            return;
        }

        try {
            setLoading(true);
            const request = {
                title,
                description,
                type,
                target,
                hostelId: hId,
                floorId: (target === 'FLOOR' || target === 'ROOM' || target === 'RESIDENT') ? floorId : null,
                roomId: (target === 'ROOM' || target === 'RESIDENT') ? roomId : null,
                residentId: target === 'RESIDENT' ? residentId : null
            };

            await announcementService.createAnnouncement(request);
            toast.success("Announcement posted successfully!");

            // Reset form
            setTitle("");
            setDescription("");
            setTarget("GLOBAL");
            setFloorId("");
            setRoomId("");
            setResidentId("");

            // Refresh history
            fetchHistory();
        } catch (error) {
            console.error("Post Error:", error);
            toast.error(error.message || "Failed to post announcement");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this announcement?")) return;
        try {
            await announcementService.deleteAnnouncement(id);
            toast.success("Deleted");
            fetchHistory();
        } catch (error) {
            toast.error("Failed to delete");
        }
    };

    // Guard: If no hostelId, show setup guide
    if (!user?.hostelId) {
        return (
            <OwnerLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
                    <div className="h-24 w-24 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                        <Megaphone className="h-12 w-12 text-[#7C3AED]" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 mb-2">Announcements & Alerts</h2>
                    <p className="text-slate-500 font-bold mb-8 max-w-md">
                        Please setup your property layout (floors and rooms) before you can start broadcasting announcements to residents.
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
                title="Announcements"
                subtitle="Broadcast updates and sends targeted notices to floors or individuals"
                action={
                    <div className="flex gap-2">
                        <Badge variant="outline" className="h-10 bg-white border-slate-100 rounded-xl px-4 flex items-center gap-2 text-[#7C3AED] font-black uppercase text-[10px] tracking-widest shadow-sm">
                            <Megaphone className="h-4 w-4" />
                            Status: Live Notice Board
                        </Badge>
                    </div>
                }
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10">
                {/* Compose Reminder */}
                <div className="lg:col-span-5 space-y-6">
                    <Card className="border-none shadow-[0_20px_60px_-15px_rgba(124,58,237,0.1)] rounded-[2.5rem] bg-white overflow-hidden text-left sticky top-8">
                        <CardHeader className="bg-[#7C3AED] text-white p-8">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-2xl bg-white/20 flex items-center justify-center">
                                    <Megaphone className="h-5 w-5" />
                                </div>
                                <CardTitle className="text-xl font-black">Quick Post</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <div className="space-y-2">
                                <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest pl-1">Title</Label>
                                <Input
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Water Shortage Alert"
                                    className="rounded-xl border-slate-100 h-12 font-bold focus:ring-[#7C3AED]"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest pl-1">Audience</Label>
                                    <Select value={target} onValueChange={(val) => {
                                        setTarget(val);
                                        setFloorId("");
                                        setRoomId("");
                                        setResidentId("");
                                    }}>
                                        <SelectTrigger className="rounded-xl border-slate-100 h-12 font-bold">
                                            <SelectValue placeholder="Target" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-none shadow-2xl font-bold">
                                            <SelectItem value="GLOBAL">Property Wide</SelectItem>
                                            <SelectItem value="FLOOR">Specific Floor</SelectItem>
                                            <SelectItem value="ROOM">Specific Room</SelectItem>
                                            <SelectItem value="RESIDENT">Specific Resident</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {['FLOOR', 'ROOM', 'RESIDENT'].includes(target) && (
                                    <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                                        <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest pl-1">Select Floor</Label>
                                        <Select value={floorId} onValueChange={setFloorId}>
                                            <SelectTrigger className="rounded-xl border-slate-100 h-12 font-bold">
                                                <SelectValue placeholder="Which floor?" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl border-none shadow-2xl font-bold">
                                                {floors.map(f => (
                                                    <SelectItem key={f.floorId} value={f.floorId.toString()}>Floor {f.floorName}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                {['ROOM', 'RESIDENT'].includes(target) && (
                                    <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                                        <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest pl-1">Select Room</Label>
                                        <Select value={roomId} onValueChange={setRoomId} disabled={!floorId}>
                                            <SelectTrigger className="rounded-xl border-slate-100 h-12 font-bold">
                                                <SelectValue placeholder="Which room?" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl border-none shadow-2xl font-bold">
                                                {rooms.map(r => (
                                                    <SelectItem key={r.roomId} value={r.roomId.toString()}>Room {r.roomNumber}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                {target === 'RESIDENT' && (
                                    <div className="col-span-2 space-y-2 animate-in fade-in slide-in-from-top-1">
                                        <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest pl-1">Select Resident</Label>
                                        <Select value={residentId} onValueChange={setResidentId} disabled={!roomId && !floorId}>
                                            <SelectTrigger className="rounded-xl border-slate-100 h-12 font-bold">
                                                <SelectValue placeholder="Who is it for?" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl border-none shadow-2xl font-bold">
                                                {residents.map(res => (
                                                    <SelectItem key={res.residentId} value={res.residentId.toString()}>
                                                        {res.fullName} (Room {res.roomNumber})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest pl-1">Category</Label>
                                <div className="grid grid-cols-3 gap-2">
                                    {[
                                        { id: 'INFO', label: 'Info', icon: Info, color: 'blue' },
                                        { id: 'MAINTENANCE', label: 'Maint', icon: Clock, color: 'slate' },
                                        { id: 'ALERT', label: 'Alert', icon: AlertTriangle, color: 'red' },
                                        { id: 'PAYMENT', label: 'Rent', icon: CreditCard, color: 'amber' },
                                        { id: 'OTHER', label: 'Other', icon: BellRing, color: 'purple' },
                                    ].map((cat) => (
                                        <button
                                            key={cat.id}
                                            onClick={() => setType(cat.id)}
                                            className={cn(
                                                "p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-1",
                                                type === cat.id
                                                    ? `bg-${cat.color}-50 border-${cat.color}-200 text-${cat.color}-600 ring-2 ring-${cat.color}-100`
                                                    : "bg-slate-50 border-transparent text-slate-400 opacity-60 hover:opacity-100"
                                            )}
                                        >
                                            <cat.icon className="h-4 w-4" />
                                            <span className="text-[8px] font-black uppercase text-center leading-none">{cat.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest pl-1">Detailed Message</Label>
                                <Textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="rounded-[1.5rem] border-slate-100 min-h-[120px] p-4 font-semibold resize-none focus:ring-[#7C3AED]"
                                    placeholder="e.g. Due to tank cleaning, water will be unavailable..."
                                />
                            </div>

                            <Button
                                onClick={handleSend}
                                disabled={loading}
                                className="w-full h-14 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-black shadow-lg shadow-purple-100 gap-2 transition-all mt-4"
                            >
                                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                                {loading ? "Posting..." : "Post Announcement"}
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Broadcast History */}
                <div className="lg:col-span-7 space-y-6">
                    <div className="flex items-center justify-between ml-1">
                        <div className="flex items-center gap-2">
                            <Clock className="h-5 w-5 text-[#7C3AED]" />
                            <h2 className="text-xl font-black text-slate-800">Recent Post History</h2>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {historyLoading ? (
                            <div className="py-20 flex flex-col items-center justify-center gap-4 text-slate-300">
                                <Loader2 className="h-10 w-10 animate-spin" />
                                <p className="font-black text-[10px] uppercase tracking-widest">Loading Records...</p>
                            </div>
                        ) : announcements.length > 0 ? (
                            announcements.map((item) => (
                                <Card key={item.id} className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)] hover:shadow-[0_15px_45px_rgba(0,0,0,0.05)] transition-all duration-300 rounded-[2.5rem] bg-white group overflow-hidden text-left border-l-4 border-transparent hover:border-[#7C3AED]">
                                    <CardContent className="p-8">
                                        <div className="flex flex-col md:flex-row gap-6">
                                            <div className="flex-1 space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <Badge className={cn(
                                                        "rounded-xl font-black text-[9px] uppercase tracking-widest px-3 py-1 border-none",
                                                        item.type === "ALERT" ? "bg-red-50 text-red-500" :
                                                            item.type === "MAINTENANCE" ? "bg-slate-100 text-slate-500" :
                                                                item.type === "PAYMENT" ? "bg-amber-50 text-amber-500" :
                                                                    item.type === "OTHER" ? "bg-purple-50 text-purple-500" :
                                                                        "bg-blue-50 text-blue-500"
                                                    )}>
                                                        {item.type}
                                                    </Badge>
                                                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" /> {new Date(item.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </span>
                                                </div>
                                                <h3 className="text-xl font-black text-slate-800 tracking-tight">{item.title}</h3>
                                                <p className="text-sm text-slate-500 font-semibold leading-relaxed">
                                                    {item.description}
                                                </p>
                                            </div>
                                            <div className="flex flex-col md:items-end justify-between min-w-[140px] pt-4 md:pt-0 border-t md:border-t-0 border-slate-50 gap-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="bg-slate-50 px-3 py-1.5 rounded-xl flex items-center gap-2">
                                                        <Users className="h-3.5 w-3.5 text-slate-400" />
                                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-tight">{item.target === 'GLOBAL' ? 'All Residents' : `Floor: ${item.floorName}`}</span>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        onClick={() => handleDelete(item.id)}
                                                        className="h-10 w-10 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                    >
                                                        <Trash2 className="h-5 w-5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <div className="py-20 text-center bg-slate-50/50 rounded-[3rem] border-4 border-dashed border-slate-100 flex flex-col items-center gap-4">
                                <div className="h-16 w-16 rounded-full bg-white flex items-center justify-center text-slate-200 shadow-sm">
                                    <Megaphone className="h-8 w-8" />
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-400">No Post History</h4>
                                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Start broadcasting from the compose panel</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Notification Stats */}
            {/*          */}
        </OwnerLayout>
    );
};


export default ReminderManagement;
