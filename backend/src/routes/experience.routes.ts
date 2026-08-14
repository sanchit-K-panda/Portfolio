import { Router } from 'express'
import prisma from '../lib/prisma'
import { asyncHandler } from '../lib/errors'

const router = Router()

// GET /api/experience - Get all experience
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const experience = await prisma.experience.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    })
    res.json(experience)
  })
)

export default router
