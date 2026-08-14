import { Router } from 'express'
import prisma from '../lib/prisma'
import { HttpError, asyncHandler } from '../lib/errors'

const router = Router()

// GET /api/projects - Get all projects
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const projects = await prisma.project.findMany({
      orderBy: [{ featured: 'desc' }, { order: 'asc' }, { createdAt: 'desc' }],
    })
    res.json(projects)
  })
)

// GET /api/projects/:id - Get single project
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
    })
    if (!project) {
      throw new HttpError(404, 'Project not found')
    }
    res.json(project)
  })
)

export default router
