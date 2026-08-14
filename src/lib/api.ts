// API utility functions for frontend-backend communication

import { ApiError } from './errors'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

type ErrorBody = {
  error?: string | { message?: string }
  errors?: Array<{ msg?: string }>
}

function messageFromBody(body: unknown, fallback: string): string {
  if (typeof body === 'string') return body.trim() || fallback
  if (!body || typeof body !== 'object') return fallback

  const { error, errors } = body as ErrorBody
  if (typeof error === 'string' && error) return error
  if (error && typeof error === 'object' && error.message) return error.message
  if (Array.isArray(errors) && errors.length > 0) {
    const messages = errors.map((e) => e.msg).filter((msg): msg is string => Boolean(msg))
    if (messages.length > 0) return messages.join(', ')
  }
  return fallback
}

/**
 * Reads the response body without letting a non-JSON body (HTML error page,
 * plain-text rate-limit message, empty response) mask the original failure.
 */
async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

async function request<T>(path: string, init: RequestInit | undefined, fallbackMessage: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, init)
  } catch (error) {
    // Network/CORS failures carry no status, so surface them as a 0 status.
    throw new ApiError(`${fallbackMessage}: the server could not be reached`, 0, error)
  }

  const body = await parseBody(response)

  if (!response.ok) {
    throw new ApiError(messageFromBody(body, fallbackMessage), response.status, body)
  }

  return body as T
}

function jsonRequest(method: string, data: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }
}

// Contact Form Submission
export async function submitContactForm(data: {
  name: string
  email: string
  subject: string
  message: string
}) {
  return request('/api/contact', jsonRequest('POST', data), 'Failed to send message')
}

// Newsletter Subscription
export async function subscribeToNewsletter(email: string) {
  return request('/api/newsletter', jsonRequest('POST', { email }), 'Failed to subscribe')
}

// Fetch Projects
export async function fetchProjects() {
  return request('/api/projects', undefined, 'Failed to fetch projects')
}

// Fetch Skills
export async function fetchSkills() {
  return request('/api/skills', undefined, 'Failed to fetch skills')
}

// Fetch Experience
export async function fetchExperience() {
  return request('/api/experience', undefined, 'Failed to fetch experience')
}

// Fetch Testimonials
export async function fetchTestimonials() {
  return request('/api/testimonials', undefined, 'Failed to fetch testimonials')
}

// Fetch Blog Posts
export async function fetchBlogPosts() {
  return request('/api/blog', undefined, 'Failed to fetch blog posts')
}

// Fetch Contact Messages
export async function fetchContacts() {
  return request('/api/contact', { headers: getAuthHeaders() }, 'Failed to fetch messages')
}

// Fetch Newsletter Subscribers
export async function fetchSubscribers() {
  return request('/api/newsletter', { headers: getAuthHeaders() }, 'Failed to fetch subscribers')
}

// Increment Blog Post Views
export async function incrementBlogViews(slug: string) {
  return request(`/api/blog/${slug}/view`, { method: 'POST' }, 'Failed to increment views')
}

// Admin Authentication
export async function adminLogin(email: string, password: string) {
  return request<{ token: string; user: { id: string; email: string; role: string } }>(
    '/api/auth/login',
    jsonRequest('POST', { email, password }),
    'Login failed'
  )
}

// Admin API calls with authentication
function getAuthHeaders() {
  const token = localStorage.getItem('adminToken')
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

// Admin - Create Project
export async function createProject(data: unknown) {
  return request(
    '/api/projects',
    { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data) },
    'Failed to create project'
  )
}

// Admin - Update Project
export async function updateProject(id: string, data: unknown) {
  return request(
    `/api/projects/${id}`,
    { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(data) },
    'Failed to update project'
  )
}

// Admin - Delete Project
export async function deleteProject(id: string) {
  return request(
    `/api/projects/${id}`,
    { method: 'DELETE', headers: getAuthHeaders() },
    'Failed to delete project'
  )
}

// Admin - Delete Contact Message
export async function deleteContact(id: string) {
  return request(
    `/api/contact/${id}`,
    { method: 'DELETE', headers: getAuthHeaders() },
    'Failed to delete message'
  )
}
