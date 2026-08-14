import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import rateLimit from 'express-rate-limit'

// Routes
import contactRoutes from './routes/contact.routes'
import newsletterRoutes from './routes/newsletter.routes'
import projectRoutes from './routes/project.routes'
import skillRoutes from './routes/skill.routes'
import experienceRoutes from './routes/experience.routes'
import testimonialRoutes from './routes/testimonial.routes'
import blogRoutes from './routes/blog.routes'
import authRoutes from './routes/auth.routes'
import { HttpError, logError, toError } from './lib/errors'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
})

app.use('/api/', limiter)

// Routes
app.use('/api/contact', contactRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/skills', skillRoutes)
app.use('/api/experience', experienceRoutes)
app.use('/api/testimonials', testimonialRoutes)
app.use('/api/blog', blogRoutes)
app.use('/api/auth', authRoutes)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// Error handling middleware - must stay last so every route error lands here
app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  const error = toError(err)
  const status = error instanceof HttpError ? error.status : 500
  const expose = error instanceof HttpError ? error.expose : false

  logError(`${req.method} ${req.originalUrl}`, error)

  if (res.headersSent) {
    return next(error)
  }

  res.status(status).json({
    error: {
      message: expose ? error.message : 'Internal Server Error',
      status,
    },
  })
})

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📝 Environment: ${process.env.NODE_ENV}`)
  console.log(`🔗 Frontend URL: ${process.env.FRONTEND_URL}`)
})

// Handle server errors
server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    logError('server:listen', new Error(`Port ${PORT} is already in use`))
  } else {
    logError('server:listen', error)
  }
  process.exit(1)
})

const shutdownOnFatalError = (context: string, error: unknown) => {
  logError(context, error)
  server.close(() => process.exit(1))
  // Force exit if connections keep the server open
  setTimeout(() => process.exit(1), 5000).unref()
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  shutdownOnFatalError('uncaughtException', error)
})

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason) => {
  shutdownOnFatalError('unhandledRejection', reason)
})

export default app
