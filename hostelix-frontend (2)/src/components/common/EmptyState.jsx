import React from "react";
import { Ghost } from "lucide-react";

/**
 * EmptyState - Modern, borderless component for development placeholders
 * Matches the "no lines" premium aesthetic
 */
const EmptyState = ({ message, title = "Under Development" }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-8 bg-white/30 backdrop-blur-sm rounded-[2.5rem] shadow-sm">
      <div className="bg-purple-100 p-6 rounded-full mb-6 ring-8 ring-purple-50">
        <Ghost className="h-12 w-12 text-[#7C3AED] opacity-50" />
      </div>
      <h3 className="text-xl font-black text-slate-800 mb-2">{title}</h3>
      <p className="text-slate-400 font-bold max-w-sm leading-relaxed">
        {message || "We're currently building this module to provide you with the best experience. Stay tuned!"}
      </p>
    </div>
  );
};

export default EmptyState;
