import React, { useState, useEffect } from "react";
import OwnerLayout from "@/Layouts/OwnerLayout";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/owner/StatCard";
import { useAuth } from "@/context/useAuthHook";
import hostelService from "@/api/hostelService";
import paymentService from "@/api/paymentService";
import complaintService from "@/api/complaintService";
import toast from "react-hot-toast";

import {
  Users,
  Bed,
  IndianRupee,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  MoreVertical,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Activity,
  ArrowRight,
  Building2
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Dashboard - The Command Center
 * Aggregates all PG metrics into a premium interface
 */
const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [realStats, setRealStats] = useState(null);
  const [paymentStats, setPaymentStats] = useState(null);
  const [complaintStats, setComplaintStats] = useState({ openTickets: 0, resolved: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const hostelId = user?.hostelId;
      if (!hostelId) return;

      setIsLoading(true);
      try {
        const [hostelRes, paymentRes, compRes] = await Promise.all([
          hostelService.getStats(user.id),
          paymentService.getPaymentStats(hostelId, "03-2026"), // Dynamic month later
          complaintService.getStats(hostelId)
        ]);

        if (hostelRes.status === 200) {
          setRealStats(hostelRes.data);
        }

        if (paymentRes) {
          setPaymentStats(paymentRes);
        }

        if (compRes?.data) {
          setComplaintStats(compRes.data);
        }
      } catch (error) {
        console.error("Dashboard Stats Error:", error);
        toast.error("Failed to load dashboard metrics");
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, [user?.id, user?.hostelId]);

  // High level metrics - Expanded for 6-card grid reference
  const stats = [
    {
      title: "Total Beds",
      value: realStats?.totalBeds?.toString() || "0",
      subtext: "Capacity",
      trend: "up",
      trendValue: "100%",
      icon: Bed,
      scheme: "purple"
    },
    {
      title: "Occupied Beds",
      value: realStats?.occupiedBeds?.toString() || "0",
      subtext: `${realStats?.occupencyPercentage?.toFixed(1) || 0}% occupancy`,
      trend: realStats?.occupencyPercentage > 50 ? "up" : "down",
      trendValue: `${realStats?.occupencyPercentage?.toFixed(0) || 0}%`,
      icon: Users,
      scheme: "blue"
    },
    {
      title: "Pending Payments",
      value: paymentStats?.pendingDues ? `₹${paymentStats.pendingDues.toLocaleString()}` : "₹0",
      subtext: "Outstanding dues",
      trend: "down",
      trendValue: paymentStats?.pendingDues > 0 ? "!" : "0",
      icon: IndianRupee,
      scheme: "orange"
    },
    {
      title: "Available Beds",
      value: realStats?.availableBeds?.toString() || "0",
      subtext: "Ready to move in",
      trend: "down",
      trendValue: "21%",
      icon: Bed,
      scheme: "purple"
    },
    {
      title: "Total Rooms",
      value: realStats?.totalRooms?.toString() || "0",
      subtext: "Active rooms",
      trend: "up",
      trendValue: "100%",
      icon: Activity,
      scheme: "purple"
    },
    {
      title: "Active Complaints",
      value: (complaintStats.openTickets + (complaintStats.inProgress || 0)).toString(),
      subtext: `${complaintStats.openTickets} unaddressed`,
      trend: complaintStats.openTickets > 0 ? "up" : "down",
      trendValue: complaintStats.openTickets.toString(),
      icon: MessageSquare,
      scheme: complaintStats.openTickets > 0 ? "red" : "green"
    }
  ];

  const recentActivities = [
    { id: 1, type: "Onboarding", text: "New resident added to system", time: "Recent", icon: Users, color: "text-[#7C3AED]", bg: "bg-purple-50" },
    { id: 2, type: "Status", text: `${complaintStats.resolved} tickets resolved this month`, time: "Live", icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50" },
    { id: 3, type: "Alert", text: `${complaintStats.openTickets} open tickets need attention`, time: "Now", icon: AlertCircle, color: "text-red-500", bg: "bg-red-50" },
  ];


  const pendingTasks = [
    { id: 1, task: "Verify WiFi service for 2nd Floor", priority: "High", due: "Today" },
    { id: 2, task: "Send rent reminders for 4 pending residents", priority: "Medium", due: "Today" }
  ];

  // Guard: If no hostelId, show setup guide
  if (!user?.hostelId) {
    return (
      <OwnerLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
          <div className="h-24 w-24 bg-purple-100 rounded-full flex items-center justify-center mb-6">
            <Building2 className="h-12 w-12 text-[#7C3AED]" />
          </div>
          <h2 className="text-3xl font-black text-slate-800 mb-2">Welcome to your HMS</h2>
          <p className="text-slate-500 font-bold mb-8 max-w-md">
            You haven't setup your property yet. Complete the configuration to start managing your PG.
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
        title="Command Center"
        subtitle="Overview of your PG metrics and daily operations"
        action={
          <Button onClick={() => navigate("/owner/pg")} className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white shadow-lg shadow-purple-100 rounded-xl px-6 transition-all duration-300 gap-2 font-bold cursor-pointer">
            Property Config
            <ArrowRight className="h-4 w-4" />
          </Button>
        }
      />


      <div className="space-y-8 pb-10">
        {/* Metrics Row - Expanded to 3x2 Grid using redesigned StatCard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="h-[140px] rounded-[2.5rem] bg-white animate-pulse" />
            ))
          ) : (
            stats.map((stat, i) => (
              <StatCard
                key={i}
                title={stat.title}
                value={stat.value}
                subtext={stat.subtext}
                icon={stat.icon}
                trend={stat.trend}
                trendValue={stat.trendValue}
                colorScheme={stat.scheme}
              />
            ))
          )}
        </div>


        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activities */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between ml-1">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-[#7C3AED]" />
                <h2 className="text-xl font-black text-slate-800">Live Activity Feed</h2>
              </div>
              <Button variant="ghost" className="text-[#7C3AED] font-black text-xs uppercase tracking-widest hover:bg-purple-50 rounded-xl px-4">See Logs</Button>
            </div>

            <Card className="border-none shadow-[0_15px_60px_-15px_rgba(0,0,0,0.04)] rounded-[2.5rem] bg-white overflow-hidden p-0">
              <CardContent className="p-0">
                {recentActivities.map((activity, idx) => (
                  <div key={activity.id} className={`p-6 flex items-center gap-6 group hover:bg-slate-50/50 transition-colors ${idx !== recentActivities.length - 1 ? "border-b border-slate-50" : ""}`}>
                    <div className={`h-12 w-12 rounded-2xl ${activity.bg} flex items-center justify-center ${activity.color} shrink-0`}>
                      <activity.icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#7C3AED]">{activity.type}</span>
                        <span className="text-slate-200">•</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1"><Clock className="h-3 w-3" /> {activity.time}</span>
                      </div>
                      <p className="font-bold text-slate-700 leading-tight">{activity.text}</p>
                    </div>
                    <Button variant="ghost" className="h-10 w-10 p-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowUpRight className="h-5 w-5 text-slate-400" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Visual Tip */}
            <Card className="bg-gradient-to-r from-[#7C3AED] to-[#9333EA] border-none rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-xl shadow-purple-200">
              <div className="absolute top-0 right-0 h-full w-1/2 bg-white/10 -skew-x-12 translate-x-32" />
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-left">
                  <h4 className="text-2xl font-black mb-2">Automate Late Fees</h4>
                  <p className="text-purple-100 font-bold max-w-sm">Setup automatic penalty rules for rent delays in the Payment module to reduce manual effort.</p>
                </div>
                <Button className="bg-white text-[#7C3AED] hover:bg-purple-50 font-black rounded-2xl h-14 px-8 shadow-xl">
                  Explore Billing
                </Button>
              </div>
            </Card>
          </div>

          {/* Pending Tasks Sidebar */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 ml-1">
              <Clock className="h-5 w-5 text-[#7C3AED]" />
              <h2 className="text-xl font-black text-slate-800">Operational Tasks</h2>
            </div>

            <div className="space-y-4">
              {pendingTasks.map((item) => (
                <Card key={item.id} className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.03)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.05)] transition-all rounded-[2rem] bg-white overflow-hidden group text-left">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <Badge className={`rounded-lg font-black text-[10px] tracking-widest border-none ${item.priority === "High" ? "bg-red-50 text-red-500" : item.priority === "Medium" ? "bg-amber-50 text-amber-500" : "bg-blue-50 text-blue-500"
                        }`}>
                        {item.priority} Priority
                      </Badge>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Due: {item.due}</span>
                    </div>
                    <h4 className="font-bold text-slate-700 mb-4 group-hover:text-[#7C3AED] transition-colors">{item.task}</h4>
                    <Button variant="ghost" className="w-full justify-between h-10 rounded-xl bg-slate-50/50 hover:bg-purple-50 group-hover:text-[#7C3AED] font-black text-xs uppercase tracking-widest px-4 transition-all">
                      Mark Done
                      <CheckCircle2 className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </OwnerLayout>
  );
};

export default Dashboard;
