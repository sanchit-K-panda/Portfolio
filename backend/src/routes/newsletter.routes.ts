import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import prisma from '../lib/prisma'
import { sendEmail } from '../lib/email'
import { HttpError, asyncHandler, logError } from '../lib/errors'

const router = Router()

// POST /api/newsletter - Subscribe to newsletter
router.post(
  '/',
  [body('email').isEmail().normalizeEmail()],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { email } = req.body

    // Check if already subscribed
    const existing = await prisma.subscriber.findUnique({
      where: { email },
    })

    if (existing) {
      if (existing.active) {
        throw new HttpError(400, 'Email already subscribed')
      }
      // Reactivate subscription
      await prisma.subscriber.update({
        where: { email },
        data: { active: true, confirmed: false },
      })
    } else {
      // Create new subscriber
      await prisma.subscriber.create({
        data: { email },
      })
    }

    // The subscription is already persisted, so a failed confirmation email is
    // logged rather than surfaced as a failed subscription.
    try {
      await sendEmail({
        to: email,
        subject: 'Confirm your newsletter subscription',
        html: `
          <h2>Welcome to my newsletter!</h2>
          <p>Thanks for subscribing! You'll receive updates on blockchain development, Web3 trends, and exclusive content.</p>
          <p>Best regards,<br/>Sanchit</p>
        `,
      })
    } catch (error) {
      logError('newsletter:confirmation-email', error)
    }

    res.status(201).json({
      success: true,
      message: 'Successfully subscribed! Check your email for confirmation.',
    })
  })
)

// POST /api/newsletter/unsubscribe - Unsubscribe from newsletter
router.post(
  '/unsubscribe',
  [body('email').isEmail().normalizeEmail()],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { email } = req.body

    const subscriber = await prisma.subscriber.findUnique({ where: { email } })
    if (!subscriber) {
      throw new HttpError(404, 'Email is not subscribed')
    }

    await prisma.subscriber.update({
      where: { email },
      data: { active: false },
    })

    res.json({ success: true, message: 'Successfully unsubscribed' })
  })
)

export default router
