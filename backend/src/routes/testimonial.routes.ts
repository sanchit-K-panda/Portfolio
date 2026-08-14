import { Router } from 'express'
import prisma from '../lib/prisma'
import { asyncRoute } from '../lib/routes'

const router = Router()

// GET /api/testimonials - Get all approved testimonials
router.get(
  '/',
  asyncRoute('Failed to fetch testimonials', async (req, res) => {
    const testimonials = await prisma.testimonial.findMany({
      where: { approved: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    })
    res.json(testimonials)
  })
)

export default router
