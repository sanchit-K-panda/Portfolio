import { Router } from 'express'
import prisma from '../lib/prisma'
import { HttpError, asyncHandler } from '../lib/errors'

const router = Router()

// GET /api/blog - Get all published blog posts
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const posts = await prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        featuredImage: true,
        category: true,
        tags: true,
        readTime: true,
        author: true,
        createdAt: true,
      },
    })
    res.json(posts)
  })
)

// GET /api/blog/:slug - Get single blog post
router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const post = await prisma.blogPost.findUnique({
      where: { slug: req.params.slug },
    })

    if (!post || !post.published) {
      throw new HttpError(404, 'Blog post not found')
    }

    // Increment view count
    await prisma.blogPost.update({
      where: { id: post.id },
      data: { views: post.views + 1 },
    })

    res.json(post)
  })
)

export default router
