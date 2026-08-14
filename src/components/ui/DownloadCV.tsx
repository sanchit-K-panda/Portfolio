'use client'

import { motion } from 'framer-motion'
import { FaDownload } from 'react-icons/fa'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { getErrorMessage, reportError } from '@/lib/errors'

const CV_PATH = '/cv/Sanchit_Blockchain_Developer_CV.pdf'

export function DownloadCV() {
  const [isDownloading, setIsDownloading] = useState(false)

  const handleDownload = async () => {
    setIsDownloading(true)

    try {
      // A missing file would otherwise fail silently on click
      const response = await fetch(CV_PATH, { method: 'HEAD' })
      if (!response.ok) {
        throw new Error(`CV is unavailable (HTTP ${response.status})`)
      }

      const link = document.createElement('a')
      link.href = CV_PATH
      link.download = 'Sanchit_Blockchain_Developer_CV.pdf'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      reportError('download-cv', error)
      toast.error(getErrorMessage(error, 'Could not download the CV. Please try again later.'))
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <motion.button
      onClick={handleDownload}
      disabled={isDownloading}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary-600 to-secondary-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isDownloading ? (
        <>
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span>Preparing...</span>
        </>
      ) : (
        <>
          <FaDownload className="w-5 h-5" />
          <span>Download CV</span>
        </>
      )}
    </motion.button>
  )
}
