import React, { useState, useEffect, useCallback } from "react";
import OwnerLayout from "@/Layouts/OwnerLayout";
import PageHeader from "@/components/common/PageHeader";
import { useAuth } from "@/context/useAuthHook";
import hostelService from "@/api/hostelService";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Plus,
    Search,
    Filter,
    Bed,
    User,
    MoreVertical,
    LayoutGrid,
    List,
    AlertCircle,
    ArrowRight
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";

/**
 * RoomsManagement - Visual occupancy tracker
 * Features Floor-wise grids and bed-level details
 */
const RoomsManagement = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [viewMode, setViewMode] = useState("grid"); // grid or list
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [occupancyData, setOccupancyData] = useState([]);

    // Filter state
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const [filters, setFilters] = useState({
        status: "all",
        roomType: "all"
    });

    const [tempFilters, setTempFilters] = useState({
        status: "all",
        roomType: "all"
    });

    const fetchOccupancy = useCallback(async () => {
        if (!user?.id) return;
        setIsLoading(true);
        try {
            const filterParams = {};
            if (searchQuery) filterParams.search = searchQuery;
            if (filters.status !== "all") filterParams.status = filters.status;
            if (filters.roomType !== "all") filterParams.roomType = filters.roomType;

            const response = await hostelService.getStatus(user.id, filterParams);
            if (response.status === 200) {
                setOccupancyData(response.data.floors || []);
            }
        } catch (error) {
            console.error("Fetch Occupancy Error:", error);
            toast.error("Failed to load occupancy data");
        } finally {
            setIsLoading(false);
        }
    }, [user?.id, filters, searchQuery]);

    const fetchStats = useCallback(async () => {
        if (!user?.id) return;
        try {
            const response = await hostelService.getStats(user.id);
            if (response.status === 200) {
                setStats(response.data);
            }
        } catch (error) {
            console.error("Fetch Stats Error:", error);
        }
    }, [user?.id]);

    useEffect(() => {
        fetchOccupancy();
        fetchStats();
    }, [fetchOccupancy, fetchStats]);

    const applyFilters = () => {
        setFilters(tempFilters);
        setIsFilterModalOpen(false);
    };

    const resetFilters = () => {
        const reset = { status: "all", roomType: "all" };
        setTempFilters(reset);
        setFilters(reset);
        setIsFilterModalOpen(false);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "Full": return "bg-red-50 text-red-600 border-red-100";
            case "Available": return "bg-amber-50 text-amber-600 border-amber-100";
            case "Empty": return "bg-green-50 text-green-600 border-green-100";
            default: return "bg-slate-50 text-slate-600";
        }
    };

    const getOccupancyPercentage = (occupied, total) => (occupied / total) * 100;

    // Guard: If no hostelId, show setup guide
    if (!user?.hostelId) {
        return (
            <OwnerLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
                    <div className="h-24 w-24 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                        <LayoutGrid className="h-12 w-12 text-[#7C3AED]" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 mb-2">Rooms & Occupancy</h2>
                    <p className="text-slate-500 font-bold mb-8 max-w-md">
                        Please setup your property layout (floors and rooms) before you can start managing room allotments and beds.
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
                title="Rooms & Beds"
                subtitle="Monitor occupancy and manage room allotments"
                action={
                    <Button onClick={() => navigate("/owner/pg")} className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-lg shadow-purple-100 rounded-xl px-6 transition-all duration-300 gap-2 font-bold cursor-pointer">
                        <Plus className="h-4 w-4" />
                        Add New Room
                    </Button>
                }

            />

            <div className="space-y-8 pb-10">
                {/* Stats Ledger (Top) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <Card className="bg-[#7C3AED] border-none rounded-[2rem] p-4 text-white shadow-xl shadow-purple-200">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
                                <Users2 className="h-5 w-5" />
                            </div>
                            <div className="text-left">
                                <p className="text-[10px] font-bold opacity-80 mb-0.5 uppercase tracking-widest leading-none">Total Capacity</p>
                                <h4 className="text-xl font-black">{stats?.totalBeds || 0} Beds</h4>
                            </div>
                        </div>
                    </Card>
                    <Card className="bg-white border-none rounded-[2rem] p-4 shadow-sm border border-slate-50">
                        <div className="flex items-center gap-3 text-left">
                            <div className="h-10 w-10 rounded-xl bg-green-50 flex items-center justify-center text-green-500">
                                <Bed className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 mb-0.5 uppercase tracking-widest leading-none">Available Beds</p>
                                <h4 className="text-xl font-black text-slate-800">{stats?.availableBeds || 0} Empty</h4>
                            </div>
                        </div>
                    </Card>
                    <Card className="bg-white border-none rounded-[2rem] p-4 shadow-sm border border-slate-50">
                        <div className="flex items-center gap-3 text-left">
                            <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center text-red-500">
                                <User className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-slate-400 mb-0.5 uppercase tracking-widest leading-none">Occupied Beds</p>
                                <h4 className="text-xl font-black text-slate-800">{stats?.occupiedBeds || 0} Full</h4>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Search & Filter Bar */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Search room number..."
                            className="pl-11 h-12 rounded-2xl border-none bg-white shadow-sm focus:ring-purple-100 transition-all font-semibold"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="bg-white p-1 rounded-2xl shadow-sm flex items-center">
                            <Button
                                variant={viewMode === "grid" ? "secondary" : "ghost"}
                                onClick={() => setViewMode("grid")}
                                className={`rounded-xl h-10 w-10 p-0 cursor-pointer ${viewMode === "grid" ? "bg-purple-50 text-[#7C3AED]" : "text-slate-400"}`}
                            >
                                <LayoutGrid className="h-5 w-5" />
                            </Button>
                            <Button
                                variant={viewMode === "list" ? "secondary" : "ghost"}
                                onClick={() => setViewMode("list")}
                                className={`rounded-xl h-10 w-10 p-0 cursor-pointer ${viewMode === "list" ? "bg-purple-50 text-[#7C3AED]" : "text-slate-400"}`}
                            >
                                <List className="h-5 w-5" />
                            </Button>
                        </div>
                        <Button
                            variant="ghost"
                            onClick={() => setIsFilterModalOpen(true)}
                            className={`bg-white shadow-sm rounded-2xl h-12 px-6 font-bold border-none hover:bg-slate-50 gap-2 cursor-pointer ${(filters.status !== "all" || filters.roomType !== "all") ? "text-[#7C3AED] ring-2 ring-purple-100" : "text-slate-600"
                                }`}
                        >

                            <Filter className="h-4 w-4" />
                            Filters
                            {(filters.status !== "all" || filters.roomType !== "all") && (
                                <span className="h-2 w-2 rounded-full bg-[#7C3AED]" />
                            )}
                        </Button>
                    </div>
                </div>

                {/* Floors List */}
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <div className="h-12 w-12 border-4 border-purple-200 border-t-[#7C3AED] rounded-full animate-spin"></div>
                        <p className="font-bold text-slate-400 animate-pulse">Scanning PG occupancy...</p>
                    </div>
                ) : occupancyData.length === 0 ? (
                    <div className="py-20 text-center bg-white rounded-[2.5rem] shadow-sm">
                        <div className="h-20 w-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Search className="h-10 w-10 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800">No rooms found</h3>
                        <p className="text-slate-500 font-bold max-w-sm mx-auto mt-2 leading-relaxed">Try adjusting your search or filters to see different results.</p>
                        <Button variant="link" onClick={resetFilters} className="text-[#7C3AED] font-black uppercase tracking-widest text-xs mt-4">Clear all filters</Button>
                    </div>
                ) : (
                    occupancyData.map((floorObj, floorIndex) => (
                        <section key={floorObj.floorId || floorIndex} className="space-y-4">
                            <div className="flex items-center gap-3 ml-1">
                                <h2 className="text-xl font-black text-slate-800">{floorObj.floorName}</h2>
                                <Badge variant="outline" className="rounded-lg bg-slate-100/50 text-slate-500 font-bold border-none px-3 py-1 text-[10px] uppercase tracking-wider">
                                    {floorObj.rooms?.length || 0} Rooms
                                </Badge>
                            </div>

                            <div className="flex gap-6 overflow-x-auto pb-6 pt-2 -mx-4 px-4 sm:-mx-1 sm:px-1 scroll-smooth snap-x snap-mandatory custom-scrollbar text-left">
                                {floorObj.rooms?.map((room) => (
                                    <Card
                                        key={room.roomId}
                                        className="w-full sm:w-[280px] shrink-0 snap-start border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_15px_45px_rgba(124,58,237,0.06)] hover:scale-[1.02] transition-all duration-300 rounded-[1.8rem] bg-white group overflow-hidden cursor-pointer"
                                    >
                                        <div className="p-1 h-1.5 bg-slate-50 group-hover:bg-purple-100 transition-colors" />
                                        <CardContent className="p-5">
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-800 font-black text-lg group-hover:bg-[#7C3AED] group-hover:text-white transition-all duration-300">
                                                    {room.roomNumber}
                                                </div>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0 rounded-xl text-slate-300 hover:text-slate-600">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="rounded-2xl border-none shadow-2xl font-bold min-w-[160px]">
                                                        <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-slate-400">Room Actions</DropdownMenuLabel>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem className="rounded-xl px-4 py-2 cursor-pointer focus:bg-purple-50 focus:text-[#7C3AED] text-sm">
                                                            Room Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            disabled={room.occupiedBedCount >= room.totalBedCount}
                                                            className="rounded-xl px-4 py-2 cursor-pointer focus:bg-purple-50 focus:text-[#7C3AED] text-sm"
                                                        >
                                                            Allocate Bed
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem className="rounded-xl px-4 py-2 cursor-pointer focus:bg-red-50 focus:text-red-500 text-sm">
                                                            Mark Maintenance
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>

                                            <div className="space-y-3">
                                                <div className="flex justify-between items-end">
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{room.roomType?.replace("_", " ")}</span>
                                                    <Badge className={`rounded-lg font-bold border py-0 text-[10px] h-5 ${getStatusColor(room.status)}`}>
                                                        {room.status}
                                                    </Badge>
                                                </div>

                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-0.5">
                                                        <span>Occupancy</span>
                                                        <span>{room.occupiedBedCount}/{room.totalBedCount} Beds</span>
                                                    </div>
                                                    <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full transition-all duration-500 rounded-full ${room.status === "Full" ? "bg-red-500" :
                                                                room.status === "Empty" ? "bg-green-500" : "bg-[#7C3AED]"
                                                                }`}
                                                            style={{ width: `${getOccupancyPercentage(room.occupiedBedCount, room.totalBedCount)}%` }}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1.5 mt-1">
                                                    <div className="flex -space-x-1.5">
                                                        {(room.beds || []).map((bed) => (
                                                            <div
                                                                key={bed.bedId}
                                                                title={`Bed: ${bed.bedNumber}`}
                                                                className={`h-6 w-6 rounded-full border-2 border-white flex items-center justify-center transition-all ${bed.isOccupied
                                                                    ? "bg-purple-100 text-[#7C3AED]"
                                                                    : "bg-slate-50 text-slate-300 border-dashed"
                                                                    }`}
                                                            >
                                                                {bed.isOccupied ? <User className="h-3 w-3" /> : <Bed className="h-3 w-3" />}
                                                            </div>
                                                        ))}
                                                    </div>
                                                    <span className="text-[9px] font-bold text-slate-400 ml-1 uppercase">
                                                        {room.totalBedCount - room.occupiedBedCount > 0 ? `${room.totalBedCount - room.occupiedBedCount} Empty` : "Full"}
                                                    </span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </section>
                    ))
                )}
            </div>

            {/* Filter Modal */}
            <Dialog open={isFilterModalOpen} onOpenChange={setIsFilterModalOpen}>
                <DialogContent className="max-w-md max-h-[90vh] overflow-hidden rounded-[2.5rem] border-none shadow-2xl p-0 gap-0 flex flex-col bg-white">

                    <div className="bg-[#7C3AED] p-8 text-white">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black">Refine Your View</DialogTitle>
                            <DialogDescription className="text-purple-100 font-bold">
                                Sift through rooms by occupancy status or sharing type.
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    <div className="p-8 space-y-6 text-left bg-white overflow-y-auto custom-scrollbar flex-1">

                        <div className="space-y-2">
                            <Label className="font-bold text-slate-600 text-xs uppercase tracking-widest">Occupancy Status</Label>
                            <Select
                                value={tempFilters.status}
                                onValueChange={(val) => setTempFilters(prev => ({ ...prev, status: val }))}
                            >
                                <SelectTrigger className="h-12 rounded-xl border-slate-100 font-bold focus:border-purple-200 focus:ring-purple-100 transition-all cursor-pointer">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-none shadow-xl font-bold">
                                    <SelectItem value="all">All Rooms</SelectItem>
                                    <SelectItem value="Available">Available (Partial/Empty)</SelectItem>
                                    <SelectItem value="Empty">Strictly Empty</SelectItem>
                                    <SelectItem value="Full">Fully Occupied</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label className="font-bold text-slate-600 text-xs uppercase tracking-widest">Sharing Type</Label>
                            <Select
                                value={tempFilters.roomType}
                                onValueChange={(val) => setTempFilters(prev => ({ ...prev, roomType: val }))}
                            >
                                <SelectTrigger className="h-12 rounded-xl border-slate-100 font-bold focus:border-purple-200 focus:ring-purple-100 transition-all cursor-pointer">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-none shadow-xl font-bold">
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="SINGLE">Single Sharing</SelectItem>
                                    <SelectItem value="DOUBLE">Double Sharing</SelectItem>
                                    <SelectItem value="TRIPLE">Triple Sharing</SelectItem>
                                    <SelectItem value="FOUR_SHARING">Four Sharing</SelectItem>
                                    <SelectItem value="FIVE_SHARING">Five Sharing</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="p-8 bg-slate-50 flex flex-col sm:flex-row gap-2">

                        <Button
                            variant="ghost"
                            onClick={resetFilters}
                            className="h-12 rounded-xl font-bold text-slate-500 hover:bg-white hover:text-red-500 transition-all cursor-pointer"
                        >
                            Reset
                        </Button>
                        <Button
                            onClick={applyFilters}
                            className="flex-1 h-12 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-black shadow-lg shadow-purple-100 transition-all cursor-pointer"
                        >
                            Apply Filters
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </OwnerLayout>
    );
};


// Internal Users2 import helper (fix for Lucide)
const Users2 = (props) => (
    <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
);

export default RoomsManagement;
