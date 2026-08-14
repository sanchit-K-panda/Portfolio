'use client'

import { useEffect, useState } from 'react'
import { useInView } from 'react-intersection-observer'

/** Observes a section once and reports whether it has entered the viewport. */
export function useSectionInView(threshold = 0.1) {
  return useInView({ triggerOnce: true, threshold })
}

/** Tracks whether the window has been scrolled past the given offset in pixels. */
export function useScrolledPast(offset: number) {
  const [scrolledPast, setScrolledPast] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolledPast(window.scrollY > offset)

    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [offset])

  return scrolledPast
}
