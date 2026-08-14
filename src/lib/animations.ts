import type { Target } from 'framer-motion'

interface RevealVariant {
  hidden: Target
  visible: Target
}

export const fadeIn: RevealVariant = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
}

export const fadeInUp: RevealVariant = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0 },
}

export const fadeInUpSmall: RevealVariant = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export const fadeInDownSmall: RevealVariant = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0 },
}

export const slideInLeft: RevealVariant = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0 },
}

export const slideInLeftSmall: RevealVariant = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
}

export const slideInRightSmall: RevealVariant = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0 },
}

export const scaleIn: RevealVariant = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 },
}

export const popIn: RevealVariant = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 },
}

/**
 * Motion props that animate to the visible state once the element is in view
 * and otherwise hold the hidden state.
 */
export function revealOnView(inView: boolean, variant: RevealVariant = fadeInUp) {
  return {
    initial: variant.hidden,
    animate: inView ? variant.visible : ({} as Target),
  }
}

/**
 * Motion props that animate to the visible state the first time the element
 * scrolls into view, driven by framer-motion's own viewport detection.
 */
export function revealWhileInView(variant: RevealVariant = fadeInUpSmall) {
  return {
    initial: variant.hidden,
    whileInView: variant.visible,
    viewport: { once: true },
  }
}

/** Motion props that animate to the visible state on mount. */
export function revealOnMount(variant: RevealVariant = fadeInUpSmall) {
  return {
    initial: variant.hidden,
    animate: variant.visible,
  }
}

/** Motion props for the common hover-lift / tap-shrink button interaction. */
export const pressable = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.98 },
}

/** Motion props for the common hover-grow / tap-shrink interaction. */
export const pressableGrow = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.95 },
}

/** Motion props for the pronounced hover-grow / tap-shrink icon interaction. */
export const pressableIcon = {
  whileHover: { scale: 1.1 },
  whileTap: { scale: 0.9 },
}
