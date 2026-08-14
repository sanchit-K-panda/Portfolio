import { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { getJwtSecret } from '../lib/config'

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string
    email: string
    role: string
  }
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const payload = jwt.verify(header.slice('Bearer '.length), getJwtSecret())

    if (typeof payload === 'string' || typeof payload.userId !== 'string') {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    req.user = {
      userId: payload.userId,
      email: String(payload.email),
      role: String(payload.role),
    }

    next()
  } catch {
    return res.status(401).json({ error: 'Unauthorized' })
  }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' })
  }
  next()
}
