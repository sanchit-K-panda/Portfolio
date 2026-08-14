import * as Sentry from '@sentry/nextjs'

export class ApiError extends Error {
  readonly status: number
  readonly details?: unknown

  constructor(message: string, status: number, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error instanceof Error && error.message) return error.message
  if (typeof error === 'string' && error) return error
  return fallback
}

/**
 * Logs an error and forwards it to Sentry so failures are never silently dropped.
 */
export function reportError(context: string, error: unknown): void {
  console.error(`[${context}]`, error)
  Sentry.captureException(error instanceof Error ? error : new Error(getErrorMessage(error)), {
    tags: { context },
  })
}
