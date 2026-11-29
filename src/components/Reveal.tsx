"use client";

import { motion, useInView } from "motion/react";
import { useRef, useEffect, useState, type ReactNode } from "react";

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-12% 0px" });
  // fallback: ensure element becomes visible even if IntersectionObserver
  // doesn't trigger on some mobile environments. We show after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const shouldShow = inView || mounted;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 48 }}
      animate={shouldShow ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.9, delay: inView ? delay : 0, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
