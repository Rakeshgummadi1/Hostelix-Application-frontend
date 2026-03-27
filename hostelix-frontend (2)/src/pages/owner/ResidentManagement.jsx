import React, { useState, useEffect, useCallback } from "react";
import OwnerLayout from "@/Layouts/OwnerLayout";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    Mail,
    Phone,
    Calendar,
    BedDouble,
    CreditCard,
    UserCheck,
    Download,
    Info,
    ChevronLeft,
    ChevronRight,
    AlertTriangle,
    Bed,
    DoorOpen,
    Users2,
    Users
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import toast from "react-hot-toast";
import { useAuth } from "@/context/useAuthHook";
import residentService from "@/api/residentService";
import paymentService from "@/api/paymentService";
import hostelService from "@/api/hostelService";
import { useNavigate } from "react-router-dom";

/**
 * ResidentManagement - Full directory and onboarding
 */
const ResidentManagement = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const [sharingFilter, setSharingFilter] = useState("all");
    const [isLoading, setIsLoading] = useState(true);
    const [residentsData, setResidentsData] = useState([]);
    const [pagination, setPagination] = useState({
        page: 0,
        size: 10,
        totalPages: 0,
        totalElements: 0
    });

    // Form states for Add Resident
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [availableRooms, setAvailableRooms] = useState([]);
    const [availableBeds, setAvailableBeds] = useState([]);
    const [isRoomsLoading, setIsRoomsLoading] = useState(false);
    const [isBedsLoading, setIsBedsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        phoneNumber: "",
        aadharNumber: "",
        roomId: "",
        bedId: "",
        monthlyFees: ""
    });

    // View Details Modal State
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedResident, setSelectedResident] = useState(null);
    const [residentPayments, setResidentPayments] = useState([]);
    const [isHistoryLoading, setIsHistoryLoading] = useState(false);

    const fetchResidents = useCallback(async () => {
        const hostelId = user?.hostelId;
        if (!hostelId) return;
        setIsLoading(true);
        try {
            const params = {
                search: searchQuery || undefined,
                sharing: sharingFilter !== "all" ? parseInt(sharingFilter) : undefined,
                page: pagination.page,
                size: pagination.size
            };
            const response = await residentService.getAllResidents(hostelId, params);
            const data = response.data || response;
            const content = data.content || [];

            setResidentsData(content);
            setPagination(prev => ({
                ...prev,
                totalPages: data.totalPages || 0,
                totalElements: data.totalElements || 0
            }));

        } catch (error) {
            console.error("Fetch Residents Error:", error);
            toast.error("Failed to load residents");
        } finally {
            setIsLoading(false);
        }
    }, [user?.hostelId, user?.id, searchQuery, sharingFilter, pagination.page, pagination.size]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchResidents();
        }, 500);
        return () => clearTimeout(timer);
    }, [fetchResidents]);

    useEffect(() => {
        if (isViewModalOpen && selectedResident?.residentId) {
            const fetchHistory = async () => {
                setIsHistoryLoading(true);
                try {
                    const response = await paymentService.getResidentPayments(selectedResident.residentId);
                    // Extract data from ApiResponse wrapper if present
                    const data = response.data || response;
                    setResidentPayments(Array.isArray(data) ? data : []);
                } catch (error) {
                    console.error("Fetch History Error:", error);
                } finally {
                    setIsHistoryLoading(false);
                }
            };
            fetchHistory();
        }
    }, [isViewModalOpen, selectedResident?.residentId]);

    // Cascading room and bed selection logic
    useEffect(() => {
        const fetchHostelData = async () => {
            const hostelId = user?.hostelId;
            if (!hostelId || !isAddModalOpen) return;
            setIsRoomsLoading(true);
            try {
                const response = await hostelService.getHostelConfig(user.id);
                // Filter rooms to only show those that are Available or Empty
                const allRooms = response.data?.floors?.flatMap(f => f.rooms) || [];
                const filteredRooms = allRooms.filter(room =>
                    room.status === "Available" || room.status === "Empty"
                );
                setAvailableRooms(filteredRooms);
            } catch (error) {
                console.error("Rooms Error:", error);
            } finally {
                setIsRoomsLoading(false);
            }
        };
        fetchHostelData();
    }, [user?.hostelId, isAddModalOpen]);

    useEffect(() => {
        if (form.roomId) {
            const fetchBeds = async () => {
                setIsBedsLoading(true);
                try {
                    const response = await residentService.getAvailableBeds(form.roomId);
                    const beds = response.data || response;
                    setAvailableBeds(Array.isArray(beds) ? beds : []);
                } catch (error) {
                    toast.error("Failed to load available beds");
                } finally {
                    setIsBedsLoading(false);
                }
            };
            fetchBeds();
        } else {
            setAvailableBeds([]);
        }
    }, [form.roomId]);

    const handleAddResident = async () => {
        if (!form.fullName || !form.phoneNumber || !form.bedId || !form.monthlyFees) {
            toast.error("Please fill in all mandatory fields");
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                hostelId: user?.hostelId,
                fullName: form.fullName,
                email: form.email,
                phoneNumber: form.phoneNumber,
                aadharNumber: form.aadharNumber,
                bedId: parseInt(form.bedId),
                monthlyFees: parseFloat(form.monthlyFees)
            };
            const response = await residentService.registerResident(payload);
            const isSuccess = response.status === 200 || (response.data && response.data.residentId) || response.residentId;

            if (isSuccess) {
                toast.success("Resident onboarded successfully!");
                setIsAddModalOpen(false);
                setForm({
                    fullName: "",
                    email: "",
                    phoneNumber: "",
                    aadharNumber: "",
                    roomId: "",
                    bedId: "",
                    monthlyFees: ""
                });
                fetchResidents();
            }

        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to register resident");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleVacate = async (residentId) => {
        if (!window.confirm("Are you sure you want to vacate this resident? This will free the allocated bed.")) return;

        try {
            const response = await residentService.vacateResident(residentId);
            const isSuccess = response.status === 200 || response.message?.includes("successfully");

            if (isSuccess) {
                toast.success("Resident vacated successfully");
                fetchResidents();
            }

        } catch (error) {
            toast.error("Failed to vacate resident");
        }
    };

    const getStatusBadge = (status) => {
        return <Badge className="bg-green-50 text-green-600 border-green-100 font-bold rounded-lg px-2">Active</Badge>;
    };

    // Guard: If no hostelId, show setup guide
    if (!user?.hostelId) {
        return (
            <OwnerLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
                    <div className="h-24 w-24 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                        <Users className="h-12 w-12 text-[#7C3AED]" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 mb-2">Resident Management</h2>
                    <p className="text-slate-500 font-bold mb-8 max-w-md">
                        Please setup your property layout (floors and rooms) before you can start onboarding residents.
                    </p>
                    <Button
                        onClick={() => navigate("/owner/pg")}
                        className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-8 h-12 rounded-2xl font-black shadow-lg shadow-purple-200 transition-all gap-2"
                    >
                        Setup PG Property <ChevronRight className="h-5 w-5" />
                    </Button>
                </div>
            </OwnerLayout>
        );
    }

    return (
        <OwnerLayout>
            <PageHeader
                title="Residents"
                subtitle="Manage your tenant directory and onboarding"
                action={
                    <div className="flex gap-3">
                        <Dialog
                            open={isAddModalOpen}
                            onOpenChange={(open) => {
                                setIsAddModalOpen(open);
                                if (!open) {
                                    setForm({
                                        fullName: "",
                                        email: "",
                                        phoneNumber: "",
                                        aadharNumber: "",
                                        roomId: "",
                                        bedId: "",
                                        monthlyFees: ""
                                    });
                                }
                            }}
                        >
                            <DialogTrigger asChild>
                                <Button className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-lg shadow-purple-100 rounded-xl px-6 transition-all duration-300 gap-2 font-bold cursor-pointer">
                                    <Plus className="h-4 w-4" />
                                    Add Resident
                                </Button>
                            </DialogTrigger>

                            <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden rounded-[2.5rem] border-none shadow-2xl p-0 gap-0 flex flex-col font-sans">
                                <div className="bg-[#7C3AED] px-8 pt-10 pb-6 text-white relative">
                                    <div className="space-y-1 text-left">
                                        <DialogTitle className="text-2xl font-black">New Resident Onboarding</DialogTitle>
                                        <DialogDescription className="text-purple-100 font-bold">
                                            Enter resident details and allocate a room/bed.
                                        </DialogDescription>
                                    </div>
                                    <UserCheck className="absolute top-10 right-8 h-12 w-12 opacity-20" />
                                </div>
                                <div className="px-8 pt-6 pb-8 space-y-6 bg-white overflow-y-auto custom-scrollbar flex-1">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                                        <div className="space-y-2">
                                            <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Full Name</Label>
                                            <Input
                                                value={form.fullName}
                                                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                                                placeholder="e.g. Rahul Sharma"
                                                className="rounded-xl border-slate-100 h-11"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Email Address</Label>
                                            <Input
                                                value={form.email}
                                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                                placeholder="e.g. rahul@example.com"
                                                className="rounded-xl border-slate-100 h-11"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Phone Number</Label>
                                            <Input
                                                value={form.phoneNumber}
                                                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                                                placeholder="+91 00000 00000"
                                                className="rounded-xl border-slate-100 h-11"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Aadhar / ID Number</Label>
                                            <Input
                                                value={form.aadharNumber}
                                                onChange={(e) => setForm({ ...form, aadharNumber: e.target.value })}
                                                placeholder="XXXX-XXXX-XXXX"
                                                className="rounded-xl border-slate-100 h-11"
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-slate-50 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                                        <div className="space-y-2">
                                            <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Select Room</Label>
                                            <Select
                                                value={form.roomId}
                                                onValueChange={(val) => setForm({ ...form, roomId: val, bedId: "" })}
                                                disabled={isRoomsLoading}
                                            >
                                                <SelectTrigger className="rounded-xl border-slate-100 h-11 cursor-pointer">
                                                    <SelectValue placeholder={isRoomsLoading ? "Loading..." : "Select Room"} />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-xl border-none shadow-xl bg-white">
                                                    {availableRooms.map(room => (
                                                        <SelectItem key={room.roomId} value={room.roomId.toString()}>
                                                            Room {room.roomNumber}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Select Bed</Label>
                                            <Select
                                                value={form.bedId}
                                                onValueChange={(val) => setForm({ ...form, bedId: val })}
                                                disabled={isBedsLoading || !form.roomId}
                                            >
                                                <SelectTrigger className="rounded-xl border-slate-100 h-11 cursor-pointer">
                                                    <SelectValue placeholder={isBedsLoading ? "Loading..." : "Bed"} />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-xl border-none shadow-xl bg-white">
                                                    {availableBeds.map(bed => (
                                                        <SelectItem key={bed.bedId} value={bed.bedId.toString()}>
                                                            Bed {bed.bedNumber}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Monthly Fees</Label>
                                            <Input
                                                type="number"
                                                value={form.monthlyFees}
                                                onChange={(e) => setForm({ ...form, monthlyFees: e.target.value })}
                                                placeholder="₹ 0"
                                                className="rounded-xl border-slate-100 h-11"
                                            />
                                        </div>
                                    </div>

                                </div>
                                <DialogFooter className="p-8 bg-slate-50/50">
                                    <Button
                                        disabled={isSubmitting}
                                        onClick={handleAddResident}
                                        className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white w-full h-12 rounded-2xl font-black shadow-lg shadow-purple-100 transition-all cursor-pointer"
                                    >
                                        {isSubmitting ? "Onboarding..." : "Confirm & Onboard Resident"}
                                    </Button>
                                </DialogFooter>

                            </DialogContent>
                        </Dialog>
                    </div>
                }
            />

            <div className="space-y-6 pb-10">
                {/* Search & Filters */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Search by name, room or phone..."
                            className="pl-11 h-12 rounded-2xl border-none bg-white shadow-sm focus:ring-purple-100 transition-all font-semibold"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <Select value={sharingFilter} onValueChange={setSharingFilter}>
                            <SelectTrigger className="bg-white shadow-sm rounded-2xl h-12 px-6 font-bold text-slate-600 border-none hover:bg-slate-50 gap-2 w-[160px] cursor-pointer">
                                <SelectValue placeholder="Sharing" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-none shadow-xl font-bold bg-white">
                                <SelectItem value="all">All Sharings</SelectItem>
                                <SelectItem value="1">1-Sharing</SelectItem>
                                <SelectItem value="2">2-Sharing</SelectItem>
                                <SelectItem value="3">3-Sharing</SelectItem>
                                <SelectItem value="4">4-Sharing</SelectItem>
                                <SelectItem value="5">5-Sharing</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select defaultValue="all">
                            <SelectTrigger className="bg-white shadow-sm rounded-2xl h-12 px-6 font-bold text-slate-600 border-none hover:bg-slate-50 gap-2 w-[160px]">
                                <SelectValue placeholder="Payment" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-none shadow-xl font-bold bg-white">
                                <SelectItem value="all">All Payments</SelectItem>
                                <SelectItem value="paid">Paid Only</SelectItem>
                                <SelectItem value="pending">Pending Only</SelectItem>
                            </SelectContent>
                        </Select>

                        <Button variant="ghost" className="bg-white shadow-sm rounded-2xl h-12 px-4 font-bold text-slate-400 border-none hover:bg-slate-50 cursor-pointer">
                            <Filter className="h-5 w-5" />
                        </Button>
                    </div>
                </div>

                {/* Resident Table */}
                <div className="bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.03)] overflow-hidden border-none">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-slate-50 hover:bg-transparent">
                                <TableHead className="py-6 px-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">Resident Name</TableHead>
                                <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Phone</TableHead>
                                <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Room</TableHead>
                                <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Rent/Fees</TableHead>
                                <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Status</TableHead>
                                <TableHead className="w-[80px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="h-10 w-10 border-4 border-purple-200 border-t-[#7C3AED] rounded-full animate-spin"></div>
                                            <p className="font-bold text-slate-400">Loading residents...</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : residentsData.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center">
                                                <Search className="h-8 w-8 text-slate-300" />
                                            </div>
                                            <h3 className="text-lg font-black text-slate-800">No residents found</h3>
                                            <p className="text-slate-500 font-bold max-w-xs mx-auto">Try adjusting your search or filters to find what you're looking for.</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                residentsData.map((resident) => (
                                    <TableRow key={resident.residentId} className="border-slate-50 group hover:bg-slate-50/50 transition-colors">
                                        <TableCell className="py-4 px-6">
                                            <div className="flex items-center gap-3 text-left">
                                                <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm">
                                                    <AvatarFallback className="bg-purple-100 text-[#7C3AED] font-black">{resident.fullName ? resident.fullName.substring(0, 2).toUpperCase() : "R"}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-black text-slate-800 leading-none mb-1">{resident.fullName}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                                                <Phone className="h-3 w-3 text-[#7C3AED]" /> {resident.phoneNumber}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2 font-black text-slate-800">
                                                <DoorOpen className="h-4 w-4 text-[#7C3AED]" />
                                                <span>Room {resident.roomNumber}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col text-left">
                                                <span className="font-black text-slate-800">
                                                    {resident.monthlyFees ? `₹${resident.monthlyFees.toLocaleString()}` : "N/A"}
                                                </span>
                                            </div>
                                        </TableCell>

                                        <TableCell>{getStatusBadge("active")}</TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" className="h-8 w-8 p-0 rounded-xl text-slate-300 hover:text-slate-600 cursor-pointer">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="rounded-2xl border-none shadow-2xl font-bold min-w-[160px] bg-white">
                                                    <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-slate-400">Actions</DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() => {
                                                            setSelectedResident(resident);
                                                            setIsViewModalOpen(true);
                                                        }}
                                                        className="rounded-xl px-4 py-2 cursor-pointer focus:bg-purple-50 focus:text-[#7C3AED] text-sm"
                                                    >
                                                        View Details
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem className="rounded-xl px-4 py-2 cursor-pointer focus:bg-purple-50 focus:text-[#7C3AED] text-sm">
                                                        Edit Details
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={() => handleVacate(resident.residentId)}
                                                        className="rounded-xl px-4 py-2 cursor-pointer focus:bg-red-50 focus:text-red-500 text-sm"
                                                    >
                                                        Vacate Bed
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                Showing <span className="text-[#7C3AED]">{residentsData.length}</span> of {pagination.totalElements} residents
                            </p>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    disabled={pagination.page === 0}
                                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                                    className="h-10 w-10 rounded-xl border-none shadow-sm cursor-pointer bg-white"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <div className="h-10 px-4 bg-white rounded-xl flex items-center justify-center font-black text-sm text-slate-800 shadow-sm min-w-[3rem]">
                                    {pagination.page + 1}
                                </div>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    disabled={pagination.page >= pagination.totalPages - 1}
                                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                                    className="h-10 w-10 rounded-xl border-none shadow-sm cursor-pointer bg-white"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </div>

                {/* View Details Modal */}
                <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden rounded-[2.5rem] border-none shadow-2xl p-0 gap-0 flex flex-col font-sans">
                        <div className="bg-[#7C3AED] px-8 pt-10 pb-6 text-white relative">
                            <div className="space-y-1 text-left">
                                <DialogTitle className="text-2xl font-black">Resident Profile</DialogTitle>
                                <DialogDescription className="text-purple-100 font-bold">
                                    Complete details of the resident.
                                </DialogDescription>
                            </div>
                            <Info className="absolute top-10 right-8 h-12 w-12 opacity-20" />
                        </div>

                        {selectedResident && (
                            <div className="px-8 pt-6 pb-8 space-y-6 bg-white overflow-y-auto custom-scrollbar flex-1">
                                <div className="flex items-center gap-4 border-b border-slate-50 pb-6 text-left">
                                    <Avatar className="h-16 w-16 ring-4 ring-purple-50 shadow-sm">
                                        <AvatarFallback className="bg-purple-100 text-[#7C3AED] text-xl font-black">
                                            {selectedResident.fullName ? selectedResident.fullName.substring(0, 2).toUpperCase() : "R"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-800">{selectedResident.fullName}</h3>
                                        <Badge className="bg-green-50 text-green-600 border-green-100 font-bold rounded-lg px-2 mt-1">Active</Badge>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6 text-left">
                                    <div className="space-y-1">
                                        <Label className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Phone Number</Label>
                                        <p className="font-bold text-slate-700 flex items-center gap-2">
                                            <Phone className="h-3 w-3 text-[#7C3AED]" /> {selectedResident.phoneNumber}
                                        </p>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Email Address</Label>
                                        <p className="font-bold text-slate-700 flex items-center gap-2 truncate">
                                            <Mail className="h-3 w-3 text-[#7C3AED]" /> {selectedResident.email || "N/A"}
                                        </p>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Aadhar / ID</Label>
                                        <p className="font-bold text-slate-700">{selectedResident.aadharNumber || "N/A"}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Monthly Rent</Label>
                                        <p className="font-black text-[#7C3AED] text-lg">
                                            ₹{selectedResident.monthlyFees?.toLocaleString() || "0"}
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-slate-50 grid grid-cols-3 gap-4">
                                    <div className="bg-slate-50 p-3 rounded-2xl text-center">
                                        <Label className="text-slate-400 font-black text-[9px] uppercase tracking-widest mb-1 block">Room</Label>
                                        <p className="font-black text-slate-800">{selectedResident.roomNumber}</p>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-2xl text-center">
                                        <Label className="text-slate-400 font-black text-[9px] uppercase tracking-widest mb-1 block">Bed</Label>
                                        <p className="font-black text-slate-800">{selectedResident.bedNumber}</p>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-2xl text-center">
                                        <Label className="text-slate-400 font-black text-[9px] uppercase tracking-widest mb-1 block">Sharing</Label>
                                        <p className="font-black text-slate-800">{selectedResident.sharing || "N/A"}</p>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-slate-50 space-y-4 text-left">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Payment History</Label>
                                        {isHistoryLoading && <div className="h-3 w-3 border-2 border-purple-200 border-t-[#7C3AED] rounded-full animate-spin"></div>}
                                    </div>

                                    <div className="space-y-3">
                                        {residentPayments.length === 0 ? (
                                            <p className="text-xs font-bold text-slate-400 text-center py-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                                No payment records found
                                            </p>
                                        ) : (
                                            residentPayments.slice(0, 3).map((pay) => (
                                                <div key={pay.id} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-50 transition-all hover:bg-white hover:shadow-md">
                                                    <div>
                                                        <p className="text-sm font-black text-slate-800">{pay.billingMonth}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                            {pay.status === "PENDING"
                                                                ? `due date : ${new Date(pay.paymentDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
                                                                : new Date(pay.paymentDate).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: '2-digit', minute: '2-digit' })
                                                            }
                                                            {pay.paymentMethod && pay.status !== "PENDING" && ` • ${pay.paymentMethod}`}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm font-black text-[#7C3AED]">₹{pay.amount?.toLocaleString()}</p>
                                                        <Badge className={`text-[9px] font-black rounded-lg px-2 py-0 border-none shadow-none h-4 ${pay.status === "SUCCESS" ? "bg-green-100 text-green-600" : "bg-amber-100 text-amber-600"
                                                            }`}>
                                                            {pay.status}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>

                                <DialogFooter>
                                    <Button
                                        onClick={() => setIsViewModalOpen(false)}
                                        className="w-full bg-slate-800 hover:bg-slate-900 text-white h-12 rounded-2xl font-black transition-all cursor-pointer shadow-lg shadow-slate-100"
                                    >
                                        Close Profile
                                    </Button>
                                </DialogFooter>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </OwnerLayout>
    );
};

export default ResidentManagement;
