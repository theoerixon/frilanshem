import { motion } from "framer-motion";
import { memo, useState, useEffect } from "react";
import { Star } from "lucide-react";

const avatars = [
  { name: "Anna", bg: "bg-gradient-to-br from-pink-400 to-purple-500" },
  { name: "Erik", bg: "bg-gradient-to-br from-blue-400 to-cyan-500" },
  { name: "Sofia", bg: "bg-gradient-to-br from-green-400 to-emerald-500" },
  { name: "Johan", bg: "bg-gradient-to-br from-orange-400 to-red-500" },
  { name: "Maria", bg: "bg-gradient-to-br from-violet-400 to-indigo-500" },
];

const TrustedByMarquee = memo(() => {
  const [count, setCount] = useState(14872);

  useEffect(() => {
    // Animate counter on mount
    const duration = 2000;
    const steps = 50;
    const increment = Math.ceil(count / steps);
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= count) {
        setCount(count);
        clearInterval(timer);
      } else {
        setCount(current);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-8 relative overflow-hidden">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center gap-4"
        >
          {/* Avatar stack with counter */}
          <div className="flex items-center gap-4">
            <div className="flex -space-x-3">
              {avatars.map((avatar, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                  className={`relative w-10 h-10 rounded-full ${avatar.bg} border-2 border-background flex items-center justify-center text-white font-semibold text-sm shadow-lg`}
                  style={{ zIndex: avatars.length - i }}
                >
                  {avatar.name[0]}
                </motion.div>
              ))}
            </div>
            
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="text-2xl font-bold text-foreground">
                  {count.toLocaleString("sv-SE")}+
                </span>
              </div>
              <span className="text-sm text-muted-foreground">nöjda användare</span>
            </div>
          </div>

          {/* Star rating */}
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-4 h-4 fill-amber-400 text-amber-400"
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">4.9/5 betyg</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
});

TrustedByMarquee.displayName = "TrustedByMarquee";

export default TrustedByMarquee;
