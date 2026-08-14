import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { getAllowedOrigins } from './lib/config'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000
const allowedOrigins = getAllowedOrigins()

app.disable('x-powered-by')

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    }
    callback(new Error('Origin not allowed by CORS'))
  },
  credentials: true
}))

app.use(express.json({ limit: '100kb' }))

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString() 
  })
})

// Test route (non-production only)
if (process.env.NODE_ENV !== 'production') {
  app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend API is working!' })
  })
}

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📝 Environment: ${process.env.NODE_ENV}`)
  console.log(`🔗 Frontend URL: ${process.env.FRONTEND_URL}`)
  console.log(`✅ Server is ready to accept requests`)
})

// Keep process alive
process.stdin.resume()

// Handle server errors
server.on('error', (error: any) => {
  console.error('❌ Server error:', error)
  process.exit(1)
})

process.on('SIGINT', () => {
  console.log('\n👋 Shutting down gracefully...')
  server.close(() => {
    console.log('✅ Server closed')
    process.exit(0)
  })
})

export default app
