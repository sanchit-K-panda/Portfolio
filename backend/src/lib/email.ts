import nodemailer from 'nodemailer'

interface EmailOptions {
  to: string
  subject: string
  html: string
}

// Create transporter only if email credentials are configured
let transporter: nodemailer.Transporter | null = null

if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  })
}

/**
 * Sends an email and rejects when delivery fails. Callers that treat email as
 * optional must catch and log the rejection explicitly.
 */
export async function sendEmail({ to, subject, html }: EmailOptions): Promise<void> {
  if (!transporter) {
    console.warn(`⚠️  Email not configured - skipping email to ${to} (subject: ${subject})`)
    return
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'noreply@sanchit.dev',
    to,
    subject,
    html,
  })
  console.log(`✅ Email sent to ${to}`)
}
