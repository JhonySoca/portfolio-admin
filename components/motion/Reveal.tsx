"use client";
// Animaciones de entrada reutilizables (librería Motion).
import { motion, type HTMLMotionProps } from "motion/react";

// Curva de animación suave: arranca rápido y frena despacio (sensación "premium")
export const EASE = [0.22, 1, 0.36, 1] as const;

const variants = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  visible: { opacity: 1, y: 0, scale: 1 },
};

/** Retraso según la posición: cada elemento aparece un poco después del anterior */
const delayFor = (index: number) => Math.min(index, 12) * 0.045;

type Tag = "div" | "li" | "section";

/**
 * Hace aparecer un bloque deslizándose hacia arriba.
 * <Reveal as="li" index={3}> → el 4º elemento aparece con un pequeño retraso (efecto cascada).
 */
export default function Reveal({
  as = "div",
  index = 0,
  children,
  ...props
}: {
  as?: Tag;
  index?: number;
  children: React.ReactNode;
} & Omit<HTMLMotionProps<"div">, "children">) {
  const Component = { div: motion.div, li: motion.li, section: motion.section }[as] as typeof motion.div;
  return (
    <Component
      variants={variants}
      initial="hidden"
      animate="visible"
      transition={{ duration: 0.5, ease: EASE, delay: delayFor(index) }}
      {...props}
    >
      {children}
    </Component>
  );
}
