import React from "react";
import ResidentLayout from "@/Layouts/ResidentLayout";
import { useAuth } from "@/context/useAuthHook";
import paymentService from "@/api/paymentService";
import {
    Loader2,
    Search,
    Filter,
    ArrowDownLeft,
    CheckCircle2,
    Clock,
    ArrowRight,
    Download,
    IndianRupee,
    Wallet,
    TrendingUp,
    Receipt,
    Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";

/**
 * MyPayments - Fintech-inspired payment history for tenants
 */
const MyPayments = () => {
    const formatDate = (date, pattern) => {
        if (!date) return '---';
        const d = new Date(date);
        if (isNaN(d.getTime())) return '---';
        if (pattern === 'MMM yyyy') return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();
        if (pattern === 'dd MMM yyyy') return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
        return d.toLocaleDateString();
    };

    const { user } = useAuth();
    const [loading, setLoading] = React.useState(true);
    const [transactions, setTransactions] = React.useState([]);
    const [searchQuery, setSearchQuery] = React.useState("");

    const fetchPaymentHistory = React.useCallback(async () => {
        if (!user?.residentId) return;
        try {
            setLoading(true);
            const response = await paymentService.getMyPaymentHistory(user.residentId);
            setTransactions(response.data || []);
        } catch (error) {
            console.error("Payment History Error:", error);
            toast.error("Failed to load payment history");
        } finally {
            setLoading(false);
        }
    }, [user?.residentId]);

    React.useEffect(() => {
        fetchPaymentHistory();
    }, [fetchPaymentHistory]);

    const handlePayNow = async (amount, residentId) => {
        if (!amount || amount <= 0) {
            toast.error("Invalid billing amount");
            return;
        }

        const billingMonth = new Date().toLocaleDateString('en-GB', { month: '2-digit', year: 'numeric' }).replace(/\//g, '-'); // MM-YYYY
        const loadingToast = toast.loading("Initializing secure payment gateway...");

        try {
            // 1. Create order on backend (passing residentId and billingMonth)
            const response = await paymentService.createRazorpayOrder(amount, residentId, billingMonth);

            // The order details are usually returned as a JSON string in the 'data' field of our ApiResponse
            const orderData = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;

            const { id: order_id, amount: order_amount, currency } = orderData;

            if (!order_id) throw new Error("Failed to generate order ID");

            toast.dismiss(loadingToast);

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: order_amount,
                currency: currency,
                name: "Hostelix",
                description: `Rent payment for ${formatDate(new Date(), 'MMM yyyy')}`,
                order_id: order_id,
                handler: async (response) => {
                    const verificationToast = toast.loading("Verifying payment...");
                    try {
                        // 2. Verify payment on backend
                        const verification = await paymentService.verifyRazorpayPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        });

                        if (verification.status === 200) {
                            toast.success("Payment Received! Your ledger is updated.", { id: verificationToast });
                            // Refresh transaction list
                            fetchPaymentHistory();
                        } else {
                            throw new Error(verification.message || "Verification failed");
                        }
                    } catch (err) {
                        console.error("Verification Error:", err);
                        toast.error(err.message || "Payment verification failed. Please contact support.", { id: verificationToast });
                    }
                },
                prefill: {
                    name: user?.fullName || "",
                    email: user?.email || "",
                    contact: user?.phoneNumber || "",
                },
                config: {
                    display: {
                        blocks: {
                            banks: {
                                name: 'Pay via UPI',
                                instruments: [
                                    {
                                        method: 'upi'
                                    }
                                ],
                            },
                        },
                        sequence: ['block.banks'],
                        preferences: {
                            show_default_blocks: true,
                        },
                    },
                },
                theme: {
                    color: "#059669", // emerald-600
                },
                modal: {
                    ondismiss: () => {
                        toast.error("Payment cancelled");
                    }
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response) {
                toast.error(`Payment failed: ${response.error.description}`);
            });
            rzp.open();

        } catch (error) {
            toast.dismiss(loadingToast);
            console.error("Order Creation Error:", error);
            toast.error(error.message || "Failed to initiate payment. Please try again later.");
        }
    };

    const filteredTransactions = transactions.filter(txn =>
        (txn.billingMonth || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (txn.transactionId || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Current month in MM-YYYY format to match backend billingMonth
    const currentBillingMonth = new Date().toLocaleDateString('en-GB', { month: '2-digit', year: 'numeric' }).replace(/\//g, '-');

    // Check if current month is already paid
    const isCurrentMonthPaid = transactions.some(txn =>
        txn.billingMonth === currentBillingMonth &&
        (txn.status === 'PAID' || txn.status === 'SUCCESS')
    );

    if (loading) {
        return (
            <ResidentLayout>
                <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                    <div className="relative">
                        <div className="h-16 w-16 rounded-full border-4 border-emerald-100 border-t-emerald-500 animate-spin" />
                        <Wallet className="h-5 w-5 text-emerald-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    </div>
                    <p className="text-slate-400 font-bold animate-pulse">Fetching your ledger...</p>
                </div>
            </ResidentLayout>
        );
    }

    const totalPaid = transactions.filter(t => t.status === 'PAID' || t.status === 'SUCCESS').reduce((sum, t) => sum + (t.amount || 0), 0);

    return (
        <ResidentLayout>
            <div className="h-[calc(100vh-140px)] flex flex-col space-y-6 text-left max-w-2xl mx-auto md:max-w-none overflow-hidden pb-4">
                {/* ─── FIXED TOP SECTION ─── */}
                <div className="shrink-0 space-y-5 pt-1">
                    {/* Header */}
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Payments</h2>
                        <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mt-0.5">Transaction history & ledger</p>
                    </div>

                    {/* ─── Payment CTA — Compact Dark Card ─── */}
                    <div className="relative overflow-hidden rounded-[1.5rem] bg-slate-900 p-5 text-white shadow-xl shadow-slate-200">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl opacity-50" />
                        <div className="relative z-10">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-5">
                                    <div className="bg-white/5 p-3 rounded-2xl border border-white/10 shrink-0">
                                        <Wallet className="h-6 w-6 text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest mb-1 flex items-center gap-1.5">
                                            Current Rent
                                        </p>
                                        <h3 className="text-3xl font-black tracking-tighter">₹{user?.monthlyFees || "---"}</h3>
                                    </div>
                                    <div className="h-8 w-px bg-white/10" />
                                    <div className="flex flex-col gap-1">
                                        <Badge className="bg-emerald-500/10 text-emerald-400 border-none px-2 py-0.5 font-black text-[8px] tracking-widest uppercase w-fit">
                                            {formatDate(new Date(), 'MMM yyyy')}
                                        </Badge>
                                        {totalPaid > 0 && (
                                            <span className="text-slate-500 text-[9px] font-bold">
                                                ₹{totalPaid.toLocaleString()} paid
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <Button
                                    onClick={() => handlePayNow(user?.monthlyFees, user?.residentId)}
                                    disabled={isCurrentMonthPaid}
                                    className={cn(
                                        "h-11 rounded-xl font-black shadow-lg gap-2.5 px-6 transition-all duration-300 w-full md:w-auto",
                                        isCurrentMonthPaid
                                            ? "bg-slate-800 text-slate-500 cursor-not-allowed shadow-none"
                                            : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20 active:scale-95"
                                    )}
                                >
                                    {isCurrentMonthPaid ? (
                                        <>
                                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                            Rent Paid
                                        </>
                                    ) : (
                                        <>
                                            Pay Now <ArrowRight className="h-4 w-4" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* ─── Search Bar ─── */}
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Search by month or ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-11 h-11 rounded-xl border-none shadow-sm bg-white font-bold text-sm focus:ring-emerald-100"
                            />
                        </div>
                        <Button variant="ghost" className="h-11 w-11 rounded-xl bg-white shadow-sm hover:bg-slate-50 p-0 text-slate-400 border border-slate-50 shrink-0">
                            <Filter className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* ─── SCROLLABLE CONTENT ─── */}
                <div className="flex-1 overflow-y-auto pr-2 -mr-2 scrollbar-none space-y-6 pt-1">
                    {/* Past Records Heading */}
                    <div className="flex items-center justify-between px-1 sticky top-0 bg-slate-50/80 backdrop-blur-sm py-2 z-20">
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                            <Receipt className="h-4 w-4 text-emerald-500" /> Past Records
                        </h3>
                        <span className="text-[10px] font-black text-slate-400">{filteredTransactions.length} items</span>
                    </div>

                    {/* Transaction List */}
                    <div className="space-y-3">
                        {filteredTransactions.length > 0 ? (
                            filteredTransactions.map((txn, idx) => (
                                <Card
                                    key={txn.paymentId}
                                    className="border-none shadow-sm rounded-2xl bg-white group hover:shadow-md transition-all duration-300"
                                >
                                    <CardContent className="p-4">
                                        <div className="flex items-center gap-4">
                                            <div className={cn(
                                                "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border",
                                                (txn.status === 'PAID' || txn.status === 'SUCCESS')
                                                    ? "bg-emerald-50 border-emerald-100 text-emerald-600"
                                                    : "bg-amber-50 border-amber-100 text-amber-600"
                                            )}>
                                                <ArrowDownLeft className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1 min-w-0 text-left">
                                                <h4 className="font-black text-slate-800 text-sm truncate">{txn.billingMonth}</h4>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase truncate max-w-[80px]">{txn.transactionId || `PAY-${txn.paymentId}`}</span>
                                                    <span className="text-slate-200 shrink-0">•</span>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter shrink-0">
                                                        {formatDate(txn.paymentDate, 'dd MMM yyyy')}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-1 shrink-0">
                                                <span className="font-black text-slate-800 text-sm">₹{txn.amount?.toLocaleString()}</span>
                                                <div className="flex items-center gap-1">
                                                    <CheckCircle2 className={cn("h-3 w-3", (txn.status === 'PAID' || txn.status === 'SUCCESS') ? "text-emerald-500" : "text-amber-500")} />
                                                    <span className={cn(
                                                        "text-[8px] font-black uppercase tracking-widest",
                                                        (txn.status === 'PAID' || txn.status === 'SUCCESS') ? "text-emerald-600" : "text-amber-600"
                                                    )}>{txn.status}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <div className="py-12 text-center bg-white/50 rounded-3xl border border-dashed border-slate-200">
                                <Receipt className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">No Records found</p>
                            </div>
                        )}
                    </div>

                    {/* Credit Score Summary */}
                    {/* <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100/50 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center text-emerald-600 shadow-sm shrink-0">
                                <TrendingUp className="h-5 w-5" />
                            </div>
                            <div className="text-left">
                                <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Trust Rating</p>
                                <h5 className="font-black text-slate-800 text-sm tracking-tight flex items-center gap-2">Excellent (Grade A) <Badge className="bg-emerald-500 text-white border-none py-0 px-1.5 text-[8px] h-4">SAFE</Badge></h5>
                            </div>
                        </div>
                    </div> */}
                </div>
            </div>
        </ResidentLayout>
    );
};

export default MyPayments;
