import React from "react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

export const TestimonialsColumn = ({
  testimonials,
  duration = 12,
  className = "",
}) => {
  return (
    <div className={className}>
      <motion.div
        animate={{ translateY: "-50%" }}
        transition={{
          duration,
          repeat: Infinity,
          ease: "linear",
          repeatType: "loop",
        }}
        className="flex flex-col gap-6 pb-6"
      >
        {[...Array(2)].map((_, index) => (
          <React.Fragment key={index}>
            {testimonials.map((t, i) => (
              <div
                key={`${index}-${i}`}
                className="p-8 rounded-3xl glass-card
                  shadow-lg shadow-[#A78BFA]/10
                  max-w-xs"
              >
                <p className="text-[#3F3A56] text-sm leading-relaxed">
                  {t.text}
                </p>

                <div className="flex items-center gap-3 mt-6">
                  <img
                    src={t.image}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />

                  <div>
                    <div className="font-semibold text-sm text-[#1F2937]">
                      {t.name}
                    </div>
                    <div className="text-xs text-[#6B7280]">
                      {t.role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  );
};
