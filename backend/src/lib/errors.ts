import type { NextFunction, Request, RequestHandler, Response } from 'express'

export class HttpError extends Error {
  readonly status: number
  readonly expose: boolean
  readonly cause?: unknown

  constructor(status: number, message: string, cause?: unknown) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.expose = status < 500
    this.cause = cause
  }
}

export function toError(value: unknown): Error {
  if (value instanceof Error) return value
  return new Error(typeof value === 'string' ? value : JSON.stringify(value))
}

export function logError(context: string, error: unknown): void {
  const err = toError(error)
  console.error(`[${context}] ${err.name}: ${err.message}`, err.stack)
  if (err instanceof HttpError && err.cause !== undefined) {
    console.error(`[${context}] caused by:`, err.cause)
  }
}

/**
 * Forwards rejections from an async handler to the Express error middleware
 * instead of leaving them as unhandled rejections.
 */
export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next)
  }
}
