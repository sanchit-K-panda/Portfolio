import bcrypt from 'bcryptjs'
import prisma from '../lib/prisma'
import dotenv from 'dotenv'

dotenv.config()

async function seedAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL
    const password = process.env.ADMIN_PASSWORD

    if (!email || !password) {
      console.error('❌ ADMIN_EMAIL and ADMIN_PASSWORD must be set')
      process.exitCode = 1
      return
    }

    if (password.length < 12) {
      console.error('❌ ADMIN_PASSWORD must be at least 12 characters long')
      process.exitCode = 1
      return
    }

    // Check if admin already exists
    const existing = await prisma.user.findUnique({ where: { email } })

    if (existing) {
      console.log('❌ Admin user already exists')
      return
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create admin user
    const admin = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: 'admin',
      },
    })

    console.log('✅ Admin user created successfully!')
    console.log(`📧 Email: ${admin.email}`)
    console.log('🔑 Password: value of ADMIN_PASSWORD')
  } catch (error) {
    console.error('❌ Error creating admin user:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedAdmin()
