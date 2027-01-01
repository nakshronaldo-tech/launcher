import type { Transition, Variants } from "framer-motion";

export const SPRING_PRIMARY: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 28,
  mass: 0.8,
};

export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.7,
};

export const SPRING_CARD_FLIP: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 24,
  mass: 0.9,
};

export const SPRING_TILT = {
  stiffness: 300,
  damping: 26,
  mass: 0.6,
};

export const FADE_UP: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: SPRING_PRIMARY,
  },
};

export const RANK_ITEM_VARIANTS: Variants = {
  initial: { opacity: 0, scale: 0.97, y: 14 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SPRING_PRIMARY,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: -10,
    transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
  },
};

export const DRAWER_BACKDROP_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

export const DRAWER_PANEL_VARIANTS: Variants = {
  hidden: { x: "100%", opacity: 0.85 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 320, damping: 30, mass: 0.85 },
  },
  exit: {
    x: "100%",
    opacity: 0.9,
    transition: { duration: 0.22, ease: [0.32, 0.72, 0, 1] },
  },
};
