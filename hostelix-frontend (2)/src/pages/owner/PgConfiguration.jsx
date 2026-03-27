import React, { useState, useEffect } from "react";
import OwnerLayout from "@/Layouts/OwnerLayout";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Building2,
    Layers,
    DoorOpen,
    Users2,
    Plus,
    Save,
    Trash2,
    ChevronRight,
    Info,
    Hash,
    Settings2,
    CheckCircle2,
    X
} from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import toast from "react-hot-toast";
import { useAuth } from "@/context/useAuthHook";
import hostelService from "@/api/hostelService";

/**
 * PgConfiguration - Hierarchical module for defining PG structure
 * Allows owners to setup floors and then define individual rooms with sharing types
 */
const PgConfiguration = () => {
    const { user, updateUser } = useAuth();

    const reverseRoomTypeMap = {
        "SINGLE": "1-sharing",
        "DOUBLE": "2-sharing",
        "TRIPLE": "3-sharing",
        "FOUR_SHARING": "4-sharing",
        "FIVE_SHARING": "5-sharing"
    };

    // Hierarchical state for property configuration
    const [config, setConfig] = useState({
        propertyName: "",
        location: "",
        floors: []
    });

    const [isLoading, setIsLoading] = useState(true);

    const fetchConfig = async () => {
        if (!user?.id) return;
        setIsLoading(true);
        try {
            const response = await hostelService.getConfig(user.id);
            if (response.status === 200 && response.data) {
                const fetchedData = response.data;
                const mappedConfig = {
                    propertyName: fetchedData.name || "",
                    location: fetchedData.location || "",
                    floors: (fetchedData.floors || []).map(floor => ({
                        id: floor.floorId,
                        name: floor.floorName,
                        floorNo: floor.floorNumber,
                        rooms: (floor.rooms || []).map(room => ({
                            id: room.roomId,
                            roomNo: room.roomNumber,
                            type: reverseRoomTypeMap[room.roomType] || room.roomType
                        }))
                    }))
                };
                setConfig(mappedConfig);
            }
        } catch (error) {
            if (error.response?.status === 404) {
                // Initialize with empty state if not configured
                setConfig({
                    propertyName: "",
                    location: "",
                    floors: []
                });
            } else {
                toast.error("Failed to load configuration");
                console.error("Fetch Config Error:", error);
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchConfig();
    }, [user?.id]);

    // Dialog state for adding a floor
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [newFloorData, setNewFloorData] = useState({
        name: "",
        floorNo: "",
        roomCount: 1,
        rooms: [{ id: Date.now(), roomNo: "", type: "2-sharing" }]
    });

    // Room Edit/Add Dialog state
    const [isRoomDialogOpen, setIsRoomDialogOpen] = useState(false);
    const [roomForm, setRoomForm] = useState({
        id: null,
        roomNo: "",
        type: "2-sharing",
        floorId: null
    });


    // Update room fields when room count changes
    useEffect(() => {
        const count = parseInt(newFloorData.roomCount) || 1;
        const currentRooms = [...newFloorData.rooms];

        if (count > currentRooms.length) {
            const needed = count - currentRooms.length;
            const extra = Array.from({ length: needed }).map((_, i) => ({
                id: Date.now() + i,
                roomNo: "",
                type: "2-sharing"
            }));
            setNewFloorData(prev => ({ ...prev, rooms: [...prev.rooms, ...extra] }));
        } else if (count < currentRooms.length) {
            setNewFloorData(prev => ({ ...prev, rooms: currentRooms.slice(0, count) }));
        }
    }, [newFloorData.roomCount]);

    const handleAddFloor = () => {
        if (!newFloorData.name || !newFloorData.floorNo) {
            toast.error("Please fill in floor details");
            return;
        }

        const validRooms = newFloorData.rooms.every(r => r.roomNo.trim() !== "");
        if (!validRooms) {
            toast.error("Please provide room numbers for all rooms");
            return;
        }

        const newFloor = {
            id: Date.now(),
            name: newFloorData.name,
            floorNo: parseInt(newFloorData.floorNo),
            rooms: [...newFloorData.rooms]
        };

        setConfig(prev => ({ ...prev, floors: [...prev.floors, newFloor] }));
        setIsDialogOpen(false);
        setNewFloorData({
            name: "",
            floorNo: "",
            roomCount: 1,
            rooms: [{ id: Date.now(), roomNo: "", type: "2-sharing" }]
        });
        toast.success(`Floor "${newFloor.name}" added with ${newFloor.rooms.length} rooms`);
    };

    const removeFloor = (id) => {
        if (config.floors.length <= 1) {
            toast.error("At least one floor is required");
            return;
        }
        setConfig(prev => ({ ...prev, floors: prev.floors.filter(f => f.id !== id) }));
        toast.success("Floor removed");
    };

    const handleRoomEdit = (floorId, room) => {
        setRoomForm({
            id: room.id,
            roomNo: room.roomNo,
            type: room.type,
            floorId: floorId
        });
        setIsRoomDialogOpen(true);
    };

    const handleAddRoomClick = (floorId) => {
        setRoomForm({
            id: null,
            roomNo: "",
            type: "2-sharing",
            floorId: floorId
        });
        setIsRoomDialogOpen(true);
    };

    const handleRoomSave = () => {
        if (!roomForm.roomNo.trim()) {
            toast.error("Room number is required");
            return;
        }

        setConfig(prev => {
            const updatedFloors = prev.floors.map(floor => {
                if (floor.id === roomForm.floorId) {
                    let updatedRooms;
                    if (roomForm.id) {
                        // Edit existing room
                        updatedRooms = floor.rooms.map(room =>
                            room.id === roomForm.id ? { ...room, roomNo: roomForm.roomNo, type: roomForm.type } : room
                        );
                    } else {
                        // Add new room
                        const newRoom = {
                            id: Date.now(),
                            roomNo: roomForm.roomNo,
                            type: roomForm.type
                        };
                        updatedRooms = [...floor.rooms, newRoom];
                    }
                    return { ...floor, rooms: updatedRooms };
                }
                return floor;
            });
            return { ...prev, floors: updatedFloors };
        });

        setIsRoomDialogOpen(false);
        toast.success(roomForm.id ? "Room updated" : "Room added");
    };

    const handleRoomDelete = (floorId, roomId) => {
        setConfig(prev => ({
            ...prev,
            floors: prev.floors.map(floor =>
                floor.id === floorId
                    ? { ...floor, rooms: floor.rooms.filter(r => r.id !== roomId) }
                    : floor
            )
        }));
        toast.success("Room removed");
    };


    const handleSave = async () => {
        if (!user?.id) {
            toast.error("Owner session not found. Please log in again.");
            return;
        }

        try {
            const response = await toast.promise(
                hostelService.saveConfig(user.id, config),
                {
                    loading: "Saving configuration...",
                    success: "Property layout saved successfully!",
                    error: (err) =>
                        err?.response?.data?.message ??
                        err?.response?.data ??
                        "Failed to save configuration.",
                }
            );

            if (response.status === 200 || response.status === 201) {
                // Update local session with new hostelId if returned
                if (response.data?.hostelId) {
                    updateUser({ hostelId: response.data.hostelId });
                }
                // Refresh data from server to ensure sync
                await fetchConfig();
            }
        } catch (error) {
            console.error("Save Config Error:", error);
        }
    };

    return (
        <OwnerLayout>
            <PageHeader
                title="PG Configuration"
                subtitle="Granular property setup: Floors, Room IDs, and Capacity"
                action={
                    <Button onClick={handleSave} className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-lg shadow-purple-100 rounded-xl px-6 transition-all duration-300 gap-2 font-bold">
                        <Save className="h-4 w-4" />
                        Save Configuration
                    </Button>
                }
            />

            <div className="space-y-8 pb-10">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <div className="h-12 w-12 border-4 border-purple-200 border-t-[#7C3AED] rounded-full animate-spin"></div>
                        <p className="font-bold text-slate-400 animate-pulse">Loading property details...</p>
                    </div>
                ) : (
                    <>
                        {/* Empty State Warning */}
                        {config.floors.length === 0 && (
                            <div className="bg-orange-50 border-orange-100 border p-6 rounded-3xl flex items-center gap-4">
                                <Info className="h-8 w-8 text-orange-500" />
                                <div className="text-left">
                                    <h3 className="text-orange-900 font-black">No PG Configured</h3>
                                    <p className="text-orange-700 text-sm font-semibold">Please define your floors and rooms below to start managing residents.</p>
                                </div>
                            </div>
                        )}
                        {/* General Property Info */}
                        <section>
                            <div className="flex items-center gap-2 mb-4 ml-1">
                                <Building2 className="h-5 w-5 text-[#7C3AED]" />
                                <h2 className="text-xl font-black text-slate-800">Basic Information</h2>
                            </div>
                            <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] overflow-hidden bg-white">
                                <CardContent className="p-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                                        <div className="space-y-2">
                                            <Label className="text-slate-500 font-bold text-xs uppercase tracking-widest">Property Name</Label>
                                            <Input
                                                value={config.propertyName}
                                                onChange={(e) => setConfig({ ...config, propertyName: e.target.value })}
                                                className="h-12 rounded-xl border-slate-100 focus:border-purple-200 focus:ring-purple-100 transition-all font-semibold"
                                                placeholder="e.g. Skyline Residency"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-slate-500 font-bold text-xs uppercase tracking-widest">Location / Area</Label>
                                            <Input
                                                value={config.location}
                                                onChange={(e) => setConfig({ ...config, location: e.target.value })}
                                                className="h-12 rounded-xl border-slate-100 focus:border-purple-200 focus:ring-purple-100 transition-all font-semibold"
                                                placeholder="e.g. Madhapur, Hyderabad"
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </section>

                        {/* Floor Configuration */}
                        <section>
                            <div className="flex items-center justify-between mb-4 ml-1">
                                <div className="flex items-center gap-2">
                                    <Layers className="h-5 w-5 text-[#7C3AED]" />
                                    <h2 className="text-xl font-black text-slate-800">Floor Layout & Rooms</h2>
                                </div>

                                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                    <DialogTrigger asChild>
                                        <Button className="bg-purple-50 text-[#7C3AED] hover:bg-purple-100 font-black gap-2 transition-all rounded-xl border-none cursor-pointer">
                                            <Plus className="h-4 w-4" />
                                            Add New Floor
                                        </Button>

                                    </DialogTrigger>
                                    <DialogContent className="max-w-2xl rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden">
                                        <div className="bg-[#7C3AED] p-8 text-white">
                                            <DialogHeader>
                                                <DialogTitle className="text-2xl font-black">Configure New Floor</DialogTitle>
                                                <DialogDescription className="text-purple-100 font-bold">
                                                    Specify floor details and individual room identifiers.
                                                </DialogDescription>
                                            </DialogHeader>
                                        </div>
                                        <div className="p-8 space-y-6 bg-white max-h-[60vh] overflow-y-auto custom-scrollbar text-left">
                                            <div className="grid grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <Label className="font-bold text-slate-600 text-xs uppercase tracking-widest">Floor Name</Label>
                                                    <Input
                                                        placeholder="e.g. 3rd Floor"
                                                        value={newFloorData.name}
                                                        onChange={(e) => setNewFloorData({ ...newFloorData, name: e.target.value })}
                                                        className="rounded-xl border-slate-100 h-11 font-bold"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="font-bold text-slate-600 text-xs uppercase tracking-widest">Floor Number (Index)</Label>
                                                    <Input
                                                        type="number"
                                                        placeholder="e.g. 3"
                                                        value={newFloorData.floorNo}
                                                        onChange={(e) => setNewFloorData({ ...newFloorData, floorNo: e.target.value })}
                                                        className="rounded-xl border-slate-100 h-11 font-bold"
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-4 pt-4 border-t border-slate-50">
                                                <div className="flex items-center justify-between">
                                                    <Label className="font-black text-slate-800 text-sm flex items-center gap-2">
                                                        <DoorOpen className="h-4 w-4 text-[#7C3AED]" /> Room Matrix Configuration
                                                    </Label>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-xs font-bold text-slate-400">Total Rooms:</span>
                                                        <Input
                                                            type="number"
                                                            className="w-20 h-9 rounded-lg border-slate-100 text-center font-black"
                                                            value={newFloorData.roomCount}
                                                            onChange={(e) => setNewFloorData({ ...newFloorData, roomCount: e.target.value })}
                                                            min="1"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 gap-3">
                                                    {newFloorData.rooms.map((room, idx) => (
                                                        <div key={room.id} className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-50 group hover:border-purple-100 transition-colors">
                                                            <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-[10px] font-black text-slate-400 group-hover:text-[#7C3AED]">
                                                                {idx + 1}
                                                            </div>
                                                            <div className="flex-1">
                                                                <Input
                                                                    placeholder="Room No (e.g. 301)"
                                                                    value={room.roomNo}
                                                                    onChange={(e) => {
                                                                        const updated = [...newFloorData.rooms];
                                                                        updated[idx].roomNo = e.target.value;
                                                                        setNewFloorData({ ...newFloorData, rooms: updated });
                                                                    }}
                                                                    className="h-10 rounded-xl border-transparent bg-white font-bold text-sm shadow-sm"
                                                                />
                                                            </div>
                                                            <div className="flex-1">
                                                                <Select
                                                                    value={room.type}
                                                                    onValueChange={(val) => {
                                                                        const updated = [...newFloorData.rooms];
                                                                        updated[idx].type = val;
                                                                        setNewFloorData({ ...newFloorData, rooms: updated });
                                                                    }}
                                                                >
                                                                    <SelectTrigger className="h-10 rounded-xl border-transparent bg-white font-bold text-sm shadow-sm">
                                                                        <SelectValue />
                                                                    </SelectTrigger>
                                                                    <SelectContent className="rounded-xl border-none shadow-xl font-bold">
                                                                        <SelectItem value="1-sharing">Single</SelectItem>
                                                                        <SelectItem value="2-sharing">Double</SelectItem>
                                                                        <SelectItem value="3-sharing">Triple</SelectItem>
                                                                        <SelectItem value="4-sharing">Quad</SelectItem>
                                                                        <SelectItem value="5-sharing">Five</SelectItem>
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <DialogFooter className="p-8 bg-slate-50/50">
                                            <Button onClick={handleAddFloor} className="w-full h-12 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-black shadow-lg shadow-purple-100 cursor-pointer">
                                                Confirm & Add Floor
                                            </Button>
                                        </DialogFooter>

                                    </DialogContent>
                                </Dialog>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                {config.floors.map((floor, index) => (
                                    <Card key={floor.id} className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_15px_40px_rgba(124,58,237,0.06)] transition-all duration-300 rounded-[2rem] bg-white group overflow-hidden">
                                        <CardContent className="p-8">
                                            <div className="flex flex-col gap-8">
                                                <div className="flex items-center justify-between pb-6 border-b border-slate-50">
                                                    <div className="flex items-center gap-6">
                                                        <div className="h-16 w-16 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-purple-50 group-hover:text-[#7C3AED] transition-colors">
                                                            <Layers className="h-8 w-8" />
                                                        </div>
                                                        <div className="text-left">
                                                            <h3 className="text-2xl font-black text-slate-800">{floor.name}</h3>
                                                            <div className="flex items-center gap-2 mt-1">
                                                                <Badge className="bg-purple-50 text-[#7C3AED] border-none font-bold text-[10px] tracking-widest px-2">
                                                                    Floor: {floor.floorNo}
                                                                </Badge>
                                                                <span className="text-slate-200">|</span>
                                                                <Badge className="bg-slate-50 text-slate-500 border-none font-bold text-[10px] tracking-widest px-2">
                                                                    {floor.rooms.length} ROOMS
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Button
                                                        onClick={() => removeFloor(floor.id)}
                                                        variant="ghost"
                                                        className="h-12 w-12 text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all rounded-2xl p-0 cursor-pointer"
                                                    >
                                                        <Trash2 className="h-6 w-6" />
                                                    </Button>

                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-left">
                                                    {floor.rooms.map((room) => (
                                                        <div
                                                            key={room.id}
                                                            className="p-4 rounded-2xl bg-slate-50/50 border border-slate-50 group/room hover:bg-white hover:shadow-lg hover:shadow-purple-100/50 hover:border-purple-100 transition-all duration-300 cursor-default relative"
                                                        >
                                                            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/room:opacity-100 transition-opacity">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-7 w-7 rounded-lg hover:bg-purple-50 text-slate-400 hover:text-[#7C3AED] cursor-pointer"
                                                                    onClick={() => handleRoomEdit(floor.id, room)}
                                                                >
                                                                    <Settings2 className="h-3.5 w-3.5" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="icon"
                                                                    className="h-7 w-7 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 cursor-pointer"
                                                                    onClick={() => handleRoomDelete(floor.id, room.id)}
                                                                >
                                                                    <Trash2 className="h-3.5 w-3.5" />
                                                                </Button>

                                                            </div>
                                                            <div className="flex flex-col gap-1">
                                                                <span className="text-[10px] font-black text-[#7C3AED] uppercase tracking-widest opacity-60">Room</span>
                                                                <span className="text-lg font-black text-slate-700">{room.roomNo}</span>
                                                                <div className="flex items-center gap-1.5 mt-2">
                                                                    <Users2 className="h-3 w-3 text-slate-400" />
                                                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">{room.type}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}

                                                    {/* Quick Add Room Placeholder */}
                                                    <button
                                                        onClick={() => handleAddRoomClick(floor.id)}
                                                        className="p-4 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2 hover:border-[#7C3AED] hover:bg-purple-50 group/add transition-all cursor-pointer"
                                                    >
                                                        <Plus className="h-4 w-4 text-slate-300 group-hover/add:text-[#7C3AED]" />
                                                        <span className="text-[10px] font-black text-slate-300 group-hover/add:text-[#7C3AED] uppercase tracking-widest">Add Room</span>
                                                    </button>

                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </section>

                        {/* Helpful Note */}
                        <Card className="bg-purple-50/30 border-none rounded-3xl p-6">
                            <div className="flex gap-4">
                                <div className="bg-purple-100 p-2 rounded-xl h-fit">
                                    <Info className="h-5 w-5 text-[#7C3AED]" />
                                </div>
                                <div className="text-left">
                                    <h4 className="font-black text-[#7C3AED] mb-1 text-sm">Property Sync Strategy</h4>
                                    <p className="text-sm text-slate-500 font-semibold leading-relaxed">
                                        You are configuring the **Physical Blueprint** of your PG. Each Room ID you define here will become a selectable entity for **Resident Onboarding** and **Payments**. Ensure room numbers match your building's physical signage for operational clarity.
                                    </p>
                                </div>
                            </div>
                        </Card>
                    </>
                )}
            </div>

            {/* Room Edit/Add Dialog */}
            <Dialog open={isRoomDialogOpen} onOpenChange={setIsRoomDialogOpen}>
                <DialogContent className="max-w-md rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden">
                    <div className="bg-[#7C3AED] p-8 text-white">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-black">
                                {roomForm.id ? "Edit Room Details" : "Add New Room"}
                            </DialogTitle>
                            <DialogDescription className="text-purple-100 font-bold">
                                {roomForm.id ? "Update the identifier and capacity for this room." : "Define an identifier and capacity for the new room."}
                            </DialogDescription>
                        </DialogHeader>
                    </div>
                    <div className="p-8 space-y-6 bg-white text-left">
                        <div className="space-y-2">
                            <Label className="font-bold text-slate-600 text-xs uppercase tracking-widest">Room Number</Label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 font-black">#</span>
                                <Input
                                    placeholder="e.g. 101"
                                    value={roomForm.roomNo}
                                    onChange={(e) => setRoomForm({ ...roomForm, roomNo: e.target.value })}
                                    className="pl-10 h-12 rounded-xl border-slate-100 font-bold focus:border-purple-200 focus:ring-purple-100"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="font-bold text-slate-600 text-xs uppercase tracking-widest">Sharing Capacity</Label>
                            <Select
                                value={roomForm.type}
                                onValueChange={(val) => setRoomForm({ ...roomForm, type: val })}
                            >
                                <SelectTrigger className="h-12 rounded-xl border-slate-100 font-bold focus:border-purple-200 focus:ring-purple-100">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-none shadow-xl font-bold">
                                    <SelectItem value="1-sharing">Single</SelectItem>
                                    <SelectItem value="2-sharing">Double</SelectItem>
                                    <SelectItem value="3-sharing">Triple</SelectItem>
                                    <SelectItem value="4-sharing">Quad</SelectItem>
                                    <SelectItem value="5-sharing">Five</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter className="p-8 bg-slate-50/50 flex-col sm:flex-row gap-2">
                        <Button
                            variant="ghost"
                            onClick={() => setIsRoomDialogOpen(false)}
                            className="rounded-xl font-bold h-12 cursor-pointer"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleRoomSave}
                            className="flex-1 h-12 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-black shadow-lg shadow-purple-100 cursor-pointer"
                        >
                            {roomForm.id ? "Update Room" : "Add Room"}
                        </Button>
                    </DialogFooter>

                </DialogContent>
            </Dialog>
        </OwnerLayout>

    );
};

export default PgConfiguration;
