import { Router } from 'express'
import prisma from '../lib/prisma'
import { asyncRoute } from '../lib/routes'

const router = Router()

// GET /api/experience - Get all experience
router.get(
  '/',
  asyncRoute('Failed to fetch experience', async (req, res) => {
    const experience = await prisma.experience.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    })
    res.json(experience)
  })
)

export default router
