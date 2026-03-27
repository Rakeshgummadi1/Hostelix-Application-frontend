import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * StatCard - Premium Horizontal Statistics Card
 * Matches the high-fidelity reference design
 */
const StatCard = ({ title, value, icon: Icon, trend, trendValue, subtext, colorScheme = "purple" }) => {
  const isUp = trend === "up";
  const TrendIcon = isUp ? TrendingUp : TrendingDown;

  const schemes = {
    purple: {
      bg: "bg-purple-50",
      iconBg: "bg-purple-100/50",
      icon: "text-[#7C3AED]",
    },
    blue: {
      bg: "bg-blue-50",
      iconBg: "bg-blue-100/50",
      icon: "text-blue-600",
    },
    orange: {
      bg: "bg-orange-50",
      iconBg: "bg-orange-100/50",
      icon: "text-orange-500",
    },
    red: {
      bg: "bg-red-50",
      iconBg: "bg-red-100/50",
      icon: "text-red-500",
    },
  };

  const s = schemes[colorScheme] || schemes.purple;

  return (
    <Card className="border-none shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.06)] transition-all duration-500 rounded-[2rem] bg-white group cursor-pointer overflow-hidden text-left">
      <CardContent className="p-6 flex items-center gap-5">
        {/* Horizontal Layout: Icon Left, Text Right */}
        <div className={cn(
          "h-20 w-20 rounded-[1.5rem] flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:scale-105 group-hover:rotate-3 relative overflow-hidden",
          s.bg
        )}>
          <div className={cn("absolute inset-0 opacity-40", s.iconBg)} />
          <Icon className={cn("h-10 w-10 relative z-10", s.icon)} />
        </div>

        <div className="flex-1 space-y-1">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none mb-1">
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-black text-slate-800 tracking-tighter">
              {value}
            </h3>
            {trend && (
              <div className={cn(
                "flex items-center text-[10px] font-black",
                isUp ? "text-green-500" : "text-red-500"
              )}>
                <TrendIcon className="h-3 w-3 mr-0.5" />
                {trendValue}
              </div>
            )}
          </div>
          {subtext && (
            <p className="text-[10px] font-bold text-slate-400">
              {subtext}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default StatCard;
