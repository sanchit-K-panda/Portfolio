import { NextFunction, Request, RequestHandler, Response } from 'express'
import { validationResult } from 'express-validator'

/**
 * Wraps an async route handler so rejected promises are reported as a 500
 * response with the given client-facing error message.
 */
export function asyncRoute(
  errorMessage: string,
  handler: (req: Request, res: Response) => Promise<unknown>
): RequestHandler {
  return async (req, res) => {
    try {
      await handler(req, res)
    } catch (error) {
      console.error(errorMessage, error)

      if (!res.headersSent) {
        res.status(500).json({ error: errorMessage })
      }
    }
  }
}

/** Rejects the request with a 400 when express-validator collected any errors. */
export function validateRequest(req: Request, res: Response, next: NextFunction) {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }

  next()
}
