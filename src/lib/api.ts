// API utility functions for frontend-backend communication

import { getAdminToken } from '@/lib/auth'

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  auth?: boolean
  errorMessage: string
}

async function apiRequest<T = any>(
  path: string,
  { method = 'GET', body, auth = false, errorMessage }: RequestOptions
): Promise<T> {
  const headers: Record<string, string> = {}

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (auth) {
    const token = getAdminToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    ...(Object.keys(headers).length > 0 && { headers }),
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })

  if (!response.ok) {
    throw new Error(await extractErrorMessage(response, errorMessage))
  }

  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

async function extractErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const data = await response.json()
    return data.error || fallback
  } catch {
    return fallback
  }
}

// Contact Form Submission
export function submitContactForm(data: {
  name: string
  email: string
  subject: string
  message: string
}) {
  return apiRequest('/api/contact', {
    method: 'POST',
    body: data,
    errorMessage: 'Failed to send message',
  })
}

// Newsletter Subscription
export function subscribeToNewsletter(email: string) {
  return apiRequest('/api/newsletter', {
    method: 'POST',
    body: { email },
    errorMessage: 'Failed to subscribe',
  })
}

// Fetch Projects
export function fetchProjects() {
  return apiRequest('/api/projects', { errorMessage: 'Failed to fetch projects' })
}

// Fetch Skills
export function fetchSkills() {
  return apiRequest('/api/skills', { errorMessage: 'Failed to fetch skills' })
}

// Fetch Experience
export function fetchExperience() {
  return apiRequest('/api/experience', { errorMessage: 'Failed to fetch experience' })
}

// Fetch Testimonials
export function fetchTestimonials() {
  return apiRequest('/api/testimonials', { errorMessage: 'Failed to fetch testimonials' })
}

// Fetch Blog Posts
export function fetchBlogPosts() {
  return apiRequest('/api/blog', { errorMessage: 'Failed to fetch blog posts' })
}

// Fetch Contact Messages
export function fetchContacts() {
  return apiRequest('/api/contact', { errorMessage: 'Failed to fetch contact messages' })
}

// Fetch Newsletter Subscribers
export function fetchSubscribers() {
  return apiRequest('/api/newsletter', { errorMessage: 'Failed to fetch subscribers' })
}

// Delete Contact Message
export function deleteContact(id: string) {
  return apiRequest(`/api/contact/${id}`, {
    method: 'DELETE',
    errorMessage: 'Failed to delete message',
  })
}

// Increment Blog Post Views
export function incrementBlogViews(slug: string) {
  return apiRequest(`/api/blog/${slug}/view`, {
    method: 'POST',
    errorMessage: 'Failed to increment views',
  })
}

// Admin Authentication
export function adminLogin(email: string, password: string) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: { email, password },
    errorMessage: 'Login failed',
  })
}

// Admin - Create Project
export function createProject(data: any) {
  return apiRequest('/api/projects', {
    method: 'POST',
    body: data,
    auth: true,
    errorMessage: 'Failed to create project',
  })
}

// Admin - Update Project
export function updateProject(id: string, data: any) {
  return apiRequest(`/api/projects/${id}`, {
    method: 'PUT',
    body: data,
    auth: true,
    errorMessage: 'Failed to update project',
  })
}

// Admin - Delete Project
export function deleteProject(id: string) {
  return apiRequest(`/api/projects/${id}`, {
    method: 'DELETE',
    auth: true,
    errorMessage: 'Failed to delete project',
  })
}
