"use client";
// A diferencia de layout.tsx, un "template" se vuelve a montar en CADA navegación.
// Por eso aquí ponemos la animación de entrada de página: se repite al cambiar de sección.
import { motion, MotionConfig } from "motion/react";
import { EASE } from "@/components/motion/Reveal";

export default function PanelTemplate({ children }: { children: React.ReactNode }) {
  return (
    // reducedMotion="user": si el sistema tiene activado "reducir movimiento", no se anima
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
