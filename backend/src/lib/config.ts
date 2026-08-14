const MIN_JWT_SECRET_LENGTH = 32

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable ${name}`)
  }
  return value
}

export function getJwtSecret(): string {
  const secret = requireEnv('JWT_SECRET')
  if (secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET must be at least ${MIN_JWT_SECRET_LENGTH} characters long`)
  }
  return secret
}

export function getAllowedOrigins(): string[] {
  return (process.env.FRONTEND_URL || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export const isProduction = () => process.env.NODE_ENV === 'production'

export function validateConfig(): void {
  getJwtSecret()
  requireEnv('DATABASE_URL')
}
