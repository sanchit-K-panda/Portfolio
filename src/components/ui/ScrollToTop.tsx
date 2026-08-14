'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { pressableIcon } from '@/lib/animations'
import { useScrolledPast } from '@/lib/hooks'
import { scrollToTop } from '@/lib/utils'
import { FaArrowUp } from 'react-icons/fa'

export function ScrollToTop() {
  const isVisible = useScrolledPast(300)

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          {...pressableIcon}
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 p-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-full shadow-lg hover:shadow-xl z-40"
          aria-label="Scroll to top"
        >
          <FaArrowUp size={20} />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
