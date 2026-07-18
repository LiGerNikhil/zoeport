import type { Transition, Variants } from "framer-motion"

/* ── Shared spring presets ── */

export const springSlideUp: Transition = {
  type: "spring",
  damping: 28,
  stiffness: 300,
}

export const springSlideIn: Transition = {
  type: "spring",
  damping: 28,
  stiffness: 300,
}

export const springStiff: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 30,
}

export const springGentle: Transition = {
  type: "spring",
  stiffness: 60,
  damping: 15,
}

export const fadeFast: Transition = {
  duration: 0.2,
}

/* ── Shared variants ── */

export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
}

export const slideUpIn: Variants = {
  initial: { y: "100%" },
  animate: { y: 0 },
  exit: { y: "100%" },
}

export const slideRightIn: Variants = {
  initial: { x: "100%" },
  animate: { x: 0 },
  exit: { x: "100%" },
}

export const scaleIn: Variants = {
  initial: { scale: 0.9, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.9, opacity: 0 },
}

export const popButton: Variants = {
  initial: { scale: 0.85, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.85, opacity: 0 },
  tap: { scale: 0.92 },
}
