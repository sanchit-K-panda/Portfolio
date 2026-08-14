import { Router } from 'express'
import prisma from '../lib/prisma'
import { asyncHandler } from '../lib/errors'

const router = Router()

// GET /api/skills - Get all skills
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const skills = await prisma.skill.findMany({
      orderBy: [{ order: 'asc' }, { level: 'desc' }],
    })
    res.json(skills)
  })
)

export default router
