import { Router } from 'express'
import prisma from '../lib/prisma'
import { asyncRoute } from '../lib/routes'

const router = Router()

// GET /api/skills - Get all skills
router.get(
  '/',
  asyncRoute('Failed to fetch skills', async (req, res) => {
    const skills = await prisma.skill.findMany({
      orderBy: [{ order: 'asc' }, { level: 'desc' }],
    })
    res.json(skills)
  })
)

export default router
