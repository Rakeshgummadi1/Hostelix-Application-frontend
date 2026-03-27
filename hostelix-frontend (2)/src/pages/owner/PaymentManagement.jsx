import React, { useState, useEffect, useCallback } from "react";
import OwnerLayout from "@/Layouts/OwnerLayout";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Download,
    IndianRupee,
    TrendingUp,
    CreditCard,
    Clock,
    Search,
    Bell,
    CheckCircle2,
    Calendar,
    MoreVertical,
    ArrowUpRight,
    ArrowDownRight,
    ChevronLeft,
    ChevronRight,
    Plus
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
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import toast from "react-hot-toast";
import paymentService from "@/api/paymentService";
import residentService from "@/api/residentService";
import { useAuth } from "@/context/useAuthHook";

/**
 * PaymentManagement - Transaction tracking and reminders
 */
const PaymentManagement = () => {
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [paymentStats, setPaymentStats] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [pendingPayments, setPendingPayments] = useState([]);
    const [pagination, setPagination] = useState({ page: 0, size: 10, totalPages: 0, totalElements: 0 });

    // Record Payment State
    const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
    const [residents, setResidents] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [recordForm, setRecordForm] = useState({
        residentId: "",
        amount: "",
        billingMonth: "03-2026", // Default to current month
        paymentMethod: "CASH",
        transactionId: ""
    });

    const fetchData = useCallback(async () => {
        const hostelId = user?.hostelId;
        if (!hostelId) return;
        setIsLoading(true);
        try {
            const [statsRes, paymentsRes, pendingRes] = await Promise.all([
                paymentService.getPaymentStats(hostelId, "03-2026"),
                paymentService.getPayments(hostelId, {
                    search: searchQuery,
                    status: "SUCCESS", // Only show completed transactions in History
                    page: pagination.page,
                    size: pagination.size
                }),
                paymentService.getPayments(hostelId, { status: "PENDING", size: 50 })
            ]);

            // Handle standardized ApiResponse structure (accessing .data)
            setPaymentStats(statsRes.data || statsRes);

            const pData = paymentsRes.data || paymentsRes;
            setTransactions(pData.content || []);

            const pendData = pendingRes.data || pendingRes;
            setPendingPayments(pendData.content || []);

            setPagination(prev => ({
                ...prev,
                totalPages: pData.totalPages || 0,
                totalElements: pData.totalElements || 0
            }));
        } catch (error) {
            console.error("Payment Data Fetch Error:", error);
            toast.error("Failed to load payment data");
        } finally {
            setIsLoading(false);
        }
    }, [user?.hostelId, user?.id, searchQuery, pagination.page, pagination.size]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Simplified: We don't need to fetch all residents anymore
    // because we only want to record payments for those with pending dues.
    useEffect(() => {
        if (isRecordModalOpen && pendingPayments.length === 0) {
            // If they open modal and we don't have pending list, refresh data
            fetchData();
        }
    }, [isRecordModalOpen, pendingPayments.length, fetchData]);

    const handleResidentSelect = (paymentId) => {
        const selectedDue = pendingPayments.find(p => p.id.toString() === paymentId);
        if (selectedDue) {
            setRecordForm({
                ...recordForm,
                residentId: selectedDue.residentId?.toString() || "",
                amount: selectedDue.amount?.toString() || "0",
                billingMonth: selectedDue.billingMonth || ""
            });
        }
    };

    const handleRecordPayment = async () => {
        const hostelId = user?.hostelId;
        if (!recordForm.residentId || !recordForm.amount || !hostelId) {
            toast.error("Please fill in mandatory fields");
            return;
        }

        setIsSubmitting(true);
        try {
            // Convert residentId to number for backend DTO
            const payload = {
                ...recordForm,
                residentId: Number(recordForm.residentId),
                amount: Number(recordForm.amount)
            };

            const response = await paymentService.recordPayment(payload);
            const message = response.message || "Payment recorded successfully!";
            toast.success(message);

            setIsRecordModalOpen(false);
            setRecordForm({
                residentId: "",
                amount: "",
                billingMonth: "03-2026",
                paymentMethod: "CASH",
                transactionId: ""
            });
            fetchData();
        } catch (error) {
            console.error("Record Payment Error:", error);
            const errorMsg = error.response?.data?.message || "Failed to record payment";
            toast.error(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const revenueStats = [
        {
            title: "Monthly Revenue",
            amount: paymentStats?.monthlyRevenue ? `₹${paymentStats.monthlyRevenue.toLocaleString()}` : "₹0",
            trend: "+12.5%",
            trendUp: true,
            icon: TrendingUp,
            color: "text-green-500",
            bg: "bg-green-50"
        },
        {
            title: "Pending Dues",
            amount: paymentStats?.pendingDues ? `₹${paymentStats.pendingDues.toLocaleString()}` : "₹0",
            trend: "-2.4%",
            trendUp: false,
            icon: Clock,
            color: "text-amber-500",
            bg: "bg-amber-50"
        },
        {
            title: "Paid This Month",
            amount: paymentStats?.paidResidentsCount ? `${paymentStats.paidResidentsCount} Residents` : "0 Residents",
            trend: "92%",
            trendUp: true,
            icon: CheckCircle2,
            color: "text-blue-500",
            bg: "bg-blue-50"
        }
    ];

    const getStatusBadge = (status) => {
        switch (status?.toUpperCase()) {
            case "SUCCESS": return <Badge className="bg-green-50 text-green-600 border-green-100 font-bold rounded-lg px-2">Success</Badge>;
            case "PENDING": return <Badge className="bg-amber-50 text-amber-600 border-amber-100 font-bold rounded-lg px-2">Pending</Badge>;
            case "FAILED": return <Badge className="bg-red-50 text-red-600 border-red-100 font-bold rounded-lg px-2">Failed</Badge>;
            default: return <Badge className="bg-slate-50 text-slate-600 border-slate-100 font-bold rounded-lg px-2">{status || "Unknown"}</Badge>;
        }
    };

    const sendReminder = (name) => {
        toast.success(`Reminder sent to ${name} successfully!`);
    };

    // Guard: If no hostelId, show setup guide
    if (!user?.hostelId) {
        return (
            <OwnerLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
                    <div className="h-24 w-24 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                        <IndianRupee className="h-12 w-12 text-[#7C3AED]" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 mb-2">Finance & Payments</h2>
                    <p className="text-slate-500 font-bold mb-8 max-w-md">
                        Please setup your property layout (floors and rooms) before you can start managing payments and rent records.
                    </p>
                    <Button
                        onClick={() => navigate("/owner/pg")}
                        className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white px-8 h-12 rounded-2xl font-black shadow-lg shadow-purple-200 transition-all gap-2"
                    >
                        Setup PG Property <ArrowUpRight className="h-5 w-5" />
                    </Button>
                </div>
            </OwnerLayout>
        );
    }

    return (
        <OwnerLayout>
            <PageHeader
                title="Payments"
                subtitle="Track revenue, transactions, and manage pending dues"
                action={
                    <div className="flex items-center gap-3">
                        <Dialog open={isRecordModalOpen} onOpenChange={setIsRecordModalOpen}>
                            <DialogTrigger asChild>
                                <Button className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-lg shadow-purple-100 rounded-xl px-6 transition-all duration-300 gap-2 font-bold cursor-pointer">
                                    <Plus className="h-4 w-4" />
                                    Record Payment
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md max-h-[90vh] overflow-hidden rounded-[2.5rem] border-none shadow-2xl p-0 gap-0 flex flex-col font-sans bg-white">
                                <div className="bg-[#7C3AED] px-8 pt-10 pb-6 text-white relative text-left">
                                    <div className="space-y-1">
                                        <DialogTitle className="text-2xl font-black">Record Manual Payment</DialogTitle>
                                        <DialogDescription className="text-purple-100 font-bold">
                                            Log a cash, cheque, or bank transfer payment.
                                        </DialogDescription>
                                    </div>
                                    <CreditCard className="absolute top-10 right-8 h-12 w-12 opacity-20" />
                                </div>
                                <div className="px-8 pt-6 pb-8 space-y-5 bg-white overflow-y-auto custom-scrollbar flex-1">
                                    <div className="space-y-2 text-left">
                                        <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Select Resident (with Pending Dues)</Label>
                                        <Select
                                            value={pendingPayments.find(p => p.residentId?.toString() === recordForm.residentId && p.billingMonth === recordForm.billingMonth)?.id?.toString() || ""}
                                            onValueChange={handleResidentSelect}
                                        >
                                            <SelectTrigger className="rounded-xl border-slate-100 h-11 cursor-pointer bg-slate-50 border-none shadow-sm">
                                                <SelectValue placeholder="Search pending dues..." />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl border-none shadow-xl bg-white max-h-[200px]">
                                                {pendingPayments.length === 0 ? (
                                                    <div className="p-4 text-center text-xs font-bold text-slate-400">No pending dues found</div>
                                                ) : (
                                                    pendingPayments.map((p) => (
                                                        <SelectItem key={p.id} value={p.id.toString()} className="font-bold">
                                                            {p.residentName} - {p.billingMonth} (₹{p.amount})
                                                        </SelectItem>
                                                    ))
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2 text-left">
                                            <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Billing Month</Label>
                                            <Select
                                                value={recordForm.billingMonth}
                                                onValueChange={(val) => setRecordForm({ ...recordForm, billingMonth: val })}
                                            >
                                                <SelectTrigger className="rounded-xl border-none bg-slate-50 h-11 cursor-pointer">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-xl border-none shadow-xl bg-white">
                                                    <SelectItem value="03-2026" className="font-bold">March 2026</SelectItem>
                                                    <SelectItem value="02-2026" className="font-bold">February 2026</SelectItem>
                                                    <SelectItem value="01-2026" className="font-bold">January 2026</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2 text-left">
                                            <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Method</Label>
                                            <Select
                                                value={recordForm.paymentMethod}
                                                onValueChange={(val) => setRecordForm({ ...recordForm, paymentMethod: val })}
                                            >
                                                <SelectTrigger className="rounded-xl border-none bg-slate-50 h-11 cursor-pointer">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent className="rounded-xl border-none shadow-xl bg-white">
                                                    <SelectItem value="CASH" className="font-bold">Cash</SelectItem>
                                                    <SelectItem value="UPI" className="font-bold">UPI</SelectItem>
                                                    <SelectItem value="CHEQUE" className="font-bold">Cheque</SelectItem>
                                                    <SelectItem value="BANK_TRANSFER" className="font-bold">Transfer</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-2 text-left">
                                        <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Amount Paid</Label>
                                        <div className="relative">
                                            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                            <Input
                                                type="number"
                                                value={recordForm.amount}
                                                onChange={(e) => setRecordForm({ ...recordForm, amount: e.target.value })}
                                                placeholder="0.00"
                                                className="rounded-xl border-none bg-slate-50 h-11 pl-8 font-bold"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2 text-left">
                                        <Label className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Reference / TX ID (Optional)</Label>
                                        <Input
                                            value={recordForm.transactionId}
                                            onChange={(e) => setRecordForm({ ...recordForm, transactionId: e.target.value })}
                                            placeholder="e.g. UPI-123456"
                                            className="rounded-xl border-none bg-slate-50 h-11 font-bold"
                                        />
                                    </div>
                                    <Button
                                        disabled={isSubmitting}
                                        onClick={handleRecordPayment}
                                        className="w-full bg-[#7C3AED] hover:bg-[#6D28D9] text-white h-12 rounded-2xl font-black shadow-lg shadow-purple-100 transition-all cursor-pointer mt-2"
                                    >
                                        {isSubmitting ? "Recording..." : "Confirm Payment Reception"}
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                        <Button variant="outline" className="border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl px-6 transition-all duration-300 gap-2 font-bold">
                            <Download className="h-4 w-4" />
                            Export
                        </Button>
                    </div>
                }
            />

            <div className="space-y-8 pb-10">
                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {revenueStats.map((stat, i) => (
                        <Card key={i} className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.06)] transition-all duration-300 rounded-[2rem] bg-white overflow-hidden text-left">
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`h-12 w-12 rounded-2xl ${stat.bg} flex items-center justify-center ${stat.color}`}>
                                        <stat.icon className="h-6 w-6" />
                                    </div>
                                    <div className={`flex items-center gap-1 text-xs font-black ${stat.trendUp ? "text-green-500" : "text-red-500"}`}>
                                        {stat.trendUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                                        {stat.trend}
                                    </div>
                                </div>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.title}</p>
                                <h3 className="text-3xl font-black text-slate-800 tracking-tight">{stat.amount}</h3>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Ledger Section */}
                <Card className="border-none shadow-[0_15px_60px_-15px_rgba(0,0,0,0.04)] rounded-[2.5rem] bg-white overflow-hidden p-0">
                    <Tabs defaultValue="history" className="w-full">
                        <div className="px-8 pt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <TabsList className="bg-slate-100/50 p-1.5 rounded-2xl h-14 border-none">
                                <TabsTrigger value="history" className="rounded-xl px-6 font-black text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-[#7C3AED] data-[state=active]:shadow-sm transition-all h-full">Transaction History</TabsTrigger>
                                <TabsTrigger value="pending" className="rounded-xl px-6 font-black text-xs uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-[#7C3AED] data-[state=active]:shadow-sm transition-all h-full flex items-center gap-2">
                                    Pending Dues
                                    <span className="h-5 w-5 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center text-[10px] font-black">
                                        {pendingPayments.length}
                                    </span>
                                </TabsTrigger>
                            </TabsList>

                            <div className="relative w-full md:max-w-xs">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    placeholder="Search transactions..."
                                    className="pl-11 h-12 rounded-2xl border-none bg-slate-50 focus:ring-purple-100 transition-all font-semibold"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        <TabsContent value="history" className="mt-6 px-4">
                            <div className="overflow-x-auto overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="border-slate-50 hover:bg-transparent">
                                            <TableHead className="py-6 px-6 font-black text-slate-400 uppercase tracking-widest text-[10px]">Resident</TableHead>
                                            <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Amount</TableHead>
                                            <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Date</TableHead>
                                            <TableHead className="font-black text-slate-400 uppercase tracking-widest text-[10px]">Method</TableHead>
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
                                                        <p className="font-bold text-slate-400">Fetching ledger...</p>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : transactions.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} className="py-20 text-center">
                                                    <div className="flex flex-col items-center gap-3">
                                                        <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center">
                                                            <Search className="h-8 w-8 text-slate-300" />
                                                        </div>
                                                        <h3 className="text-lg font-black text-slate-800">No transactions found</h3>
                                                        <p className="text-slate-500 font-bold max-w-xs mx-auto">Try adjusting your filters or record a new payment.</p>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            transactions.map((tx) => (
                                                <TableRow key={tx.id} className="border-slate-50 group hover:bg-slate-50/50 transition-colors">
                                                    <TableCell className="py-5 px-6">
                                                        <div className="text-left">
                                                            <p className="font-black text-slate-800 leading-none mb-1">{tx.residentName}</p>
                                                            <p className="text-[10px] font-bold text-slate-400 tracking-wider flex items-center gap-1">
                                                                Room {tx.roomNumber} • {tx.transactionId || `TX-${tx.id}`}
                                                            </p>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1 font-black text-slate-800 text-left">
                                                            <IndianRupee className="h-3 w-3" /> {tx.amount?.toLocaleString()}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 text-left">
                                                            <Calendar className="h-3 w-3 text-slate-400" /> {tx.paymentDate}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-tight text-left">
                                                            <CreditCard className="h-3 w-3" /> {tx.paymentMethod}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-left">{getStatusBadge(tx.paymentStatus)}</TableCell>
                                                    <TableCell>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" className="h-8 w-8 p-0 rounded-xl text-slate-300 hover:text-slate-600">
                                                                    <MoreVertical className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="rounded-2xl border-none shadow-2xl font-bold min-w-[160px] bg-white">
                                                                <DropdownMenuItem className="rounded-xl px-4 py-2 cursor-pointer focus:bg-purple-50 focus:text-[#7C3AED]">
                                                                    View Receipt
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem className="rounded-xl px-4 py-2 cursor-pointer focus:bg-purple-50 focus:text-[#7C3AED]">
                                                                    Edit Transaction
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem className="rounded-xl px-4 py-2 cursor-pointer focus:bg-red-50 focus:text-red-500">
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Pagination */}
                            {pagination.totalPages > 1 && (
                                <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between mt-4 rounded-b-2xl">
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                        Showing <span className="text-[#7C3AED]">{transactions.length}</span> of {pagination.totalElements} results
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            disabled={pagination.page === 0}
                                            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                                            className="h-9 w-9 rounded-xl border-none shadow-sm cursor-pointer bg-white"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </Button>
                                        <div className="h-9 px-4 bg-white rounded-xl flex items-center justify-center font-black text-xs text-slate-800 shadow-sm min-w-[2.5rem]">
                                            {pagination.page + 1}
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="icon"
                                            disabled={pagination.page >= pagination.totalPages - 1}
                                            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                                            className="h-9 w-9 rounded-xl border-none shadow-sm cursor-pointer bg-white"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </TabsContent>

                        <TabsContent value="pending" className="mt-6 px-4">
                            {pendingPayments.length === 0 ? (
                                <div className="p-12 text-center space-y-4">
                                    <div className="h-16 w-16 bg-green-50 rounded-3xl flex items-center justify-center text-green-500 mx-auto">
                                        <CheckCircle2 className="h-8 w-8" />
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-black text-slate-800">All Clear!</h4>
                                        <p className="text-slate-400 font-bold max-w-xs mx-auto mt-2">No pending dues found for the current billing cycle.</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-4 md:p-8 text-center space-y-6">
                                    <div className="h-16 w-16 bg-amber-50 rounded-3xl flex items-center justify-center text-amber-500 mx-auto">
                                        <Clock className="h-8 w-8" />
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-black text-slate-800">{pendingPayments.length} Overdue Payments</h4>
                                        <p className="text-slate-400 font-bold max-w-xs mx-auto mt-2">These residents haven't cleared their rent for the selected period.</p>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto pt-4">
                                        {pendingPayments.map((pay) => (
                                            <Card key={pay.id} className="border-none shadow-sm rounded-3xl p-6 bg-slate-50/50 flex items-center justify-between text-left group hover:bg-white hover:shadow-xl transition-all duration-300">
                                                <div>
                                                    <p className="font-black text-slate-800">{pay.residentName}</p>
                                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 mt-1">
                                                        <span>Room {pay.roomNumber}</span>
                                                        <span className="text-slate-200">•</span>
                                                        <span className="text-[#7C3AED] font-black">₹{pay.amount?.toLocaleString()}</span>
                                                    </p>
                                                </div>
                                                <Button
                                                    onClick={() => sendReminder(pay.residentName)}
                                                    className="h-10 w-10 p-0 rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-100 transition-transform active:scale-95"
                                                    title="Send Reminder"
                                                >
                                                    <Bell className="h-4 w-4" />
                                                </Button>
                                            </Card>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </Card>
            </div>
        </OwnerLayout>
    );
};

export default PaymentManagement;
