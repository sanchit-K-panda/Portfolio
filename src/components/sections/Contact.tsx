'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { pressable, revealOnView } from '@/lib/animations'
import { useSectionInView } from '@/lib/hooks'
import { submitContactForm } from '@/lib/api'
import { cn } from '@/lib/utils'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import confetti from 'canvas-confetti'
import toast from 'react-hot-toast'

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

type ContactFormData = z.infer<typeof contactSchema>

const fieldClassName =
  'w-full px-4 py-3 text-sm md:text-base rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-primary-500 outline-none transition-all'

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="text-red-500 text-xs md:text-sm mt-1">{message}</p>
}

export function Contact() {
  const [ref, inView] = useSectionInView()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  })

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true)
    
    try {
      await submitContactForm(data)

      setSubmitStatus('success')
      reset()
      
      // Trigger confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      })

      // Show success toast
      toast.success('Message sent successfully! I\'ll get back to you soon. 🎉')

      setTimeout(() => setSubmitStatus('idle'), 3000)
    } catch (error) {
      console.error('Contact form error:', error)
      setSubmitStatus('error')
      toast.error('Failed to send message. Please try again.')
      setTimeout(() => setSubmitStatus('idle'), 3000)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="contact" ref={ref} className="section bg-gray-50 dark:bg-gray-900">
      <div className="container-custom max-w-4xl px-4">
        <SectionHeading
          title="Get In Touch"
          subtitle="Have a project in mind? Let's work together!"
          inView={inView}
          className="mb-8 md:mb-12"
        />

        <motion.form
          {...revealOnView(inView)}
          transition={{ delay: 0.2 }}
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div>
              <label className="block text-sm md:text-base font-medium mb-2">Name</label>
              <input
                {...register('name')}
                className={fieldClassName}
                placeholder="Your name"
              />
              <FieldError message={errors.name?.message} />
            </div>

            <div>
              <label className="block text-sm md:text-base font-medium mb-2">Email</label>
              <input
                {...register('email')}
                type="email"
                className={fieldClassName}
                placeholder="your@email.com"
              />
              <FieldError message={errors.email?.message} />
            </div>
          </div>

          <div>
            <label className="block text-sm md:text-base font-medium mb-2">Subject</label>
            <input
              {...register('subject')}
              className={fieldClassName}
              placeholder="Project inquiry"
            />
            <FieldError message={errors.subject?.message} />
          </div>

          <div>
            <label className="block text-sm md:text-base font-medium mb-2">Message</label>
            <textarea
              {...register('message')}
              rows={6}
              className={cn(fieldClassName, 'resize-none')}
              placeholder="Tell me about your project..."
            />
            <FieldError message={errors.message?.message} />
          </div>

          <motion.button
            {...pressable}
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary disabled:opacity-50 text-base md:text-lg py-3 md:py-4"
          >
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </motion.button>

          {submitStatus === 'success' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center text-sm md:text-base text-green-600 dark:text-green-400 font-medium"
            >
              ✅ Message sent successfully!
            </motion.div>
          )}

          {submitStatus === 'error' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center text-sm md:text-base text-red-600 dark:text-red-400 font-medium"
            >
              ❌ Failed to send message. Please try again.
            </motion.div>
          )}
        </motion.form>
      </div>
    </section>
  )
}
