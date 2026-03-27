import React, { useState } from "react";
import { cn } from "@/lib/utils";
import OwnerLayout from "@/Layouts/OwnerLayout";
import PageHeader from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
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
import {
    Wallet,
    Plus,
    Search,
    Filter,
    ArrowUpRight,
    ArrowDownRight,
    Utensils,
    Users,
    Zap,
    Wrench,
    MoreHorizontal,
    Calendar,
    CreditCard
} from "lucide-react";

// Static Data
const staticExpenses = [
    { id: 1, description: "Monthly Grocery (Rice, Oil, Vegetables)", amount: 15450, category: "Groceries", date: "2024-03-15", method: "UPI" },
    { id: 2, description: "Staff Salaries (Cook & Security)", amount: 45000, category: "Salaries", date: "2024-03-05", method: "Bank Transfer" },
    { id: 3, description: "Electricity Bill - Feb 2024", amount: 12300, category: "Utilities", date: "2024-03-10", method: "Online" },
    { id: 4, description: "Plumbing Repair - 2nd Floor", amount: 2500, category: "Maintenance", date: "2024-03-12", method: "Cash" },
    { id: 5, description: "New Internet Router", amount: 3500, category: "Utilities", date: "2024-03-14", method: "Credit Card" },
    { id: 6, description: "Drinking Water Cans (50 units)", amount: 2500, category: "Groceries", date: "2024-03-16", method: "Cash" },
];

const categories = [
    { name: "Groceries", icon: Utensils, color: "bg-orange-50 text-orange-600 border-orange-100" },
    { name: "Salaries", icon: Users, color: "bg-blue-50 text-blue-600 border-blue-100" },
    { name: "Utilities", icon: Zap, color: "bg-yellow-50 text-yellow-600 border-yellow-100" },
    { name: "Maintenance", icon: Wrench, color: "bg-red-50 text-red-600 border-red-100" },
    { name: "Other", icon: MoreHorizontal, color: "bg-slate-50 text-slate-600 border-slate-100" },
];

export default function ExpenseManagement() {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [filterCategory, setFilterCategory] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    const totalExpenses = staticExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Filter logic
    const filteredExpenses = staticExpenses.filter(exp => {
        const matchesCategory = filterCategory === "all" || exp.category === filterCategory;
        const matchesSearch = exp.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <OwnerLayout>
            <PageHeader
                title="Expense Tracker"
                subtitle="Monitor and manage your property's operational costs"
                action={
                    <Button
                        onClick={() => setIsAddModalOpen(true)}
                        className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-lg shadow-purple-100 rounded-xl px-6 transition-all duration-300 gap-2 font-bold cursor-pointer"
                    >
                        <Plus className="h-4 w-4" />
                        Record Expense
                    </Button>
                }
            />

            <div className="space-y-8 pb-10">
                {/* Stats Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="bg-white border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] p-6 relative overflow-hidden group">
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="h-12 w-12 bg-purple-50 rounded-2xl flex items-center justify-center text-[#7C3AED]">
                                <Wallet className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Expenses</p>
                                <h3 className="text-2xl font-black text-slate-800">₹{totalExpenses.toLocaleString()}</h3>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-1 text-emerald-500 font-bold text-xs relative z-10">
                            <ArrowUpRight className="h-3 w-3" />
                            <span>12% from last month</span>
                        </div>
                        <div className="absolute -right-4 -bottom-4 h-24 w-24 bg-purple-50/50 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                    </Card>

                    <Card className="bg-white border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] p-6 relative overflow-hidden group">
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                                <Users className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Staff Salaries</p>
                                <h3 className="text-2xl font-black text-slate-800">₹45,000</h3>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-1 text-slate-400 font-bold text-xs relative z-10">
                            <span>Fixed monthly cost</span>
                        </div>
                        <div className="absolute -right-4 -bottom-4 h-24 w-24 bg-blue-50/50 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                    </Card>

                    <Card className="bg-white border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] p-6 relative overflow-hidden group">
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="h-12 w-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600">
                                <Utensils className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Grocery Spend</p>
                                <h3 className="text-2xl font-black text-slate-800">₹17,950</h3>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-1 text-red-500 font-bold text-xs relative z-10">
                            <ArrowDownRight className="h-3 w-3" />
                            <span>8% from last month</span>
                        </div>
                        <div className="absolute -right-4 -bottom-4 h-24 w-24 bg-orange-50/50 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                    </Card>

                    <Card className="bg-white border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] p-6 relative overflow-hidden group">
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="h-12 w-12 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-600">
                                <Zap className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Electricity/Water</p>
                                <h3 className="text-2xl font-black text-slate-800">₹12,300</h3>
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-1 text-emerald-500 font-bold text-xs relative z-10">
                            <span>Expected range</span>
                        </div>
                        <div className="absolute -right-4 -bottom-4 h-24 w-24 bg-yellow-50/50 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                    </Card>
                </div>

                {/* Filter Bar */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Search expenses..."
                            className="pl-11 h-12 rounded-2xl border-none bg-white shadow-sm focus:ring-purple-100 transition-all font-semibold"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <Select value={filterCategory} onValueChange={setFilterCategory}>
                            <SelectTrigger className="bg-white shadow-sm rounded-2xl h-12 px-6 font-bold text-slate-600 border-none hover:bg-slate-50 gap-2 w-[180px] cursor-pointer">
                                <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-none shadow-xl bg-white font-bold">
                                <SelectItem value="all">All Categories</SelectItem>
                                {categories.map(cat => (
                                    <SelectItem key={cat.name} value={cat.name}>{cat.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Button variant="ghost" className="bg-white shadow-sm rounded-2xl h-12 px-4 font-bold text-slate-400 border-none hover:bg-slate-50 cursor-pointer">
                            <Filter className="h-5 w-5" />
                        </Button>
                    </div>
                </div>

                {/* Expense Table */}
                <div className="bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.03)] overflow-hidden border-none">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-slate-50 hover:bg-transparent">
                                <TableHead className="py-6 px-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">Date</TableHead>
                                <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Description</TableHead>
                                <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Category</TableHead>
                                <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Amount</TableHead>
                                <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Payment</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredExpenses.map((expense) => {
                                const category = categories.find(c => c.name === expense.category) || categories[4];
                                return (
                                    <TableRow key={expense.id} className="border-slate-50 group hover:bg-slate-50/50 transition-colors">
                                        <TableCell className="py-5 px-6 font-bold text-slate-500">
                                            {new Date(expense.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </TableCell>
                                        <TableCell>
                                            <p className="font-black text-slate-800 leading-tight">{expense.description}</p>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={cn("font-bold rounded-lg px-2.5 py-1 border", category.color)}>
                                                <category.icon className="h-3 w-3 mr-1.5" />
                                                {expense.category}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <span className="font-black text-slate-800 text-base">₹{expense.amount.toLocaleString()}</span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                                <CreditCard className="h-3 w-3" /> {expense.method}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {/* Add Expense Modal */}
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent className="max-w-xl rounded-[2.5rem] p-0 border-none shadow-2xl overflow-hidden flex flex-col text-left gap-0 font-sans">
                    <div className="bg-gradient-to-br from-[#7C3AED] to-indigo-600 px-8 pt-10 pb-6 text-white relative">
                        <div className="space-y-1 text-left">
                            <DialogTitle className="text-2xl font-black">Record Expense</DialogTitle>
                            <DialogDescription className="text-purple-100 font-bold">
                                Log operational costs for your property.
                            </DialogDescription>
                        </div>
                        <CreditCard className="absolute top-10 right-8 h-12 w-12 opacity-20" />
                    </div>

                    <div className="px-8 pt-6 pb-8 space-y-6 bg-white overflow-y-auto">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest ml-1">Expense Description</Label>
                                <Input placeholder="e.g. Monthly Grocery Supplies" className="rounded-xl border-slate-100 h-12 font-bold" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest ml-1">Amount (₹)</Label>
                                    <Input type="number" placeholder="0.00" className="rounded-xl border-slate-100 h-12 font-bold" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest ml-1">Category</Label>
                                    <Select>
                                        <SelectTrigger className="rounded-xl border-slate-100 h-12 font-bold cursor-pointer">
                                            <SelectValue placeholder="Select Type" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-none shadow-2xl bg-white font-bold">
                                            {categories.map(cat => (
                                                <SelectItem key={cat.name} value={cat.name}>{cat.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest ml-1">Date</Label>
                                    <div className="relative">
                                        <Input type="date" className="rounded-xl border-slate-100 h-12 font-bold" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest ml-1">Payment Method</Label>
                                    <Select>
                                        <SelectTrigger className="rounded-xl border-slate-100 h-12 font-bold cursor-pointer">
                                            <SelectValue placeholder="Method" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-none shadow-2xl bg-white font-bold">
                                            <SelectItem value="upi">UPI</SelectItem>
                                            <SelectItem value="cash">Cash</SelectItem>
                                            <SelectItem value="bank">Bank Transfer</SelectItem>
                                            <SelectItem value="card">Credit Card</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Button
                                onClick={() => setIsAddModalOpen(false)}
                                className="flex-1 bg-[#7C3AED] hover:bg-[#6D28D9] text-white h-12 rounded-xl font-black shadow-lg shadow-purple-100 transition-all cursor-pointer"
                            >
                                Save Expense
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setIsAddModalOpen(false)}
                                className="flex-1 border-slate-100 text-slate-500 h-12 rounded-xl font-extrabold hover:bg-slate-50 cursor-pointer"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </OwnerLayout>
    );
}
