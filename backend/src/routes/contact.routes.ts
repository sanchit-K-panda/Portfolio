import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import rateLimit from 'express-rate-limit'
import prisma from '../lib/prisma'
import { sendEmail } from '../lib/email'
import { asyncHandler, logError } from '../lib/errors'

const router = Router()

// Stricter rate limit for contact form
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // 3 requests per window
  message: 'Too many contact submissions from this IP, please try again later.',
})

// POST /api/contact - Submit contact form
router.post(
  '/',
  contactLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).escape(),
    body('email').isEmail().normalizeEmail(),
    body('subject').optional().trim().isLength({ max: 200 }).escape(),
    body('message').trim().isLength({ min: 10, max: 2000 }).escape(),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { name, email, subject, message } = req.body

    // Save to database - failures propagate to the error middleware
    await prisma.contact.create({
      data: {
        name,
        email,
        subject: subject || 'New Contact Form Submission',
        message,
      },
    })

    // Notification emails are best-effort: the submission is already stored, so
    // delivery failures are logged instead of failing the request.
    try {
      await sendEmail({
        to: process.env.ADMIN_EMAIL || 'admin@sanchit.dev',
        subject: `New Contact Form Submission from ${name}`,
        html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject || 'N/A'}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        `,
      })
    } catch (error) {
      logError('contact:admin-notification', error)
    }

    try {
      await sendEmail({
        to: email,
        subject: 'Thanks for reaching out!',
        html: `
          <h2>Thank you for contacting me!</h2>
          <p>Hi ${name},</p>
          <p>I've received your message and will get back to you as soon as possible.</p>
          <p>Best regards,<br/>Sanchit</p>
        `,
      })
    } catch (error) {
      logError('contact:user-confirmation', error)
    }

    res.status(201).json({
      success: true,
      message: 'Thank you for your message! I will get back to you soon.',
    })
  })
)

export default router
