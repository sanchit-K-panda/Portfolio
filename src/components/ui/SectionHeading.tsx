'use client'

import { ReactNode } from 'react'
import { motion, type Transition } from 'framer-motion'
import { revealOnView } from '@/lib/animations'
import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  title: string
  subtitle?: string
  inView: boolean
  transition?: Transition
  className?: string
  subtitleClassName?: string
  children?: ReactNode
}

export function SectionHeading({
  title,
  subtitle,
  inView,
  transition,
  className,
  subtitleClassName,
  children,
}: SectionHeadingProps) {
  return (
    <motion.div
      {...revealOnView(inView)}
      transition={transition}
      className={cn('text-center mb-12 md:mb-16', className)}
    >
      <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold gradient-text mb-4">
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400',
            subtitleClassName
          )}
        >
          {subtitle}
        </p>
      )}
      {children}
    </motion.div>
  )
}
