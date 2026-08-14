import { Router } from 'express'
import prisma from '../lib/prisma'
import { asyncRoute } from '../lib/routes'

const router = Router()

// GET /api/projects - Get all projects
router.get(
  '/',
  asyncRoute('Failed to fetch projects', async (req, res) => {
    const projects = await prisma.project.findMany({
      orderBy: [{ featured: 'desc' }, { order: 'asc' }, { createdAt: 'desc' }],
    })
    res.json(projects)
  })
)

// GET /api/projects/:id - Get single project
router.get(
  '/:id',
  asyncRoute('Failed to fetch project', async (req, res) => {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
    })

    if (!project) {
      return res.status(404).json({ error: 'Project not found' })
    }

    res.json(project)
  })
)

export default router
