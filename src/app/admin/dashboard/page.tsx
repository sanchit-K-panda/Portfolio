'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { AdminLayout } from '@/components/admin/AdminLayout'
import {
  fetchBlogPosts,
  fetchContacts,
  fetchProjects,
  fetchSkills,
  fetchSubscribers,
  fetchTestimonials,
} from '@/lib/api'
import { reportError } from '@/lib/errors'

interface DashboardStats {
  projects: number
  skills: number
  testimonials: number
  contacts: number
  subscribers: number
  blogPosts: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    projects: 0,
    skills: 0,
    testimonials: 0,
    contacts: 0,
    subscribers: 0,
    blogPosts: 0,
  })

  useEffect(() => {
    // Each stat is loaded independently so a single failing endpoint neither
    // hides the others nor silently passes as a count of zero.
    const fetchStats = async () => {
      const sources: Array<{ key: keyof DashboardStats; load: () => Promise<unknown> }> = [
        { key: 'projects', load: fetchProjects },
        { key: 'skills', load: fetchSkills },
        { key: 'testimonials', load: fetchTestimonials },
        { key: 'contacts', load: fetchContacts },
        { key: 'subscribers', load: fetchSubscribers },
        { key: 'blogPosts', load: fetchBlogPosts },
      ]

      const results = await Promise.allSettled(sources.map((source) => source.load()))
      const counts: Partial<DashboardStats> = {}
      const failed: string[] = []

      results.forEach((result, index) => {
        const { key } = sources[index]
        if (result.status === 'fulfilled' && Array.isArray(result.value)) {
          counts[key] = result.value.length
          return
        }

        failed.push(key)
        reportError(
          `admin-dashboard:${key}`,
          result.status === 'rejected'
            ? result.reason
            : new Error(`Expected an array of ${key}, got ${typeof result.value}`)
        )
      })

      setStats((current) => ({ ...current, ...counts }))

      if (failed.length > 0) {
        toast.error(`Failed to load stats: ${failed.join(', ')}`)
      }
    }

    fetchStats()
  }, [])

  const statCards = [
    { title: 'Projects', value: stats.projects, icon: '📁', link: '/admin/projects' },
    { title: 'Skills', value: stats.skills, icon: '⚡', link: '/admin/skills' },
    { title: 'Testimonials', value: stats.testimonials, icon: '💬', link: '/admin/testimonials' },
    { title: 'Contacts', value: stats.contacts, icon: '✉️', link: '/admin/contacts' },
    { title: 'Subscribers', value: stats.subscribers, icon: '📧', link: '/admin/subscribers' },
    { title: 'Blog Posts', value: stats.blogPosts, icon: '📝', link: '/admin/blog' },
  ]

  const quickActions = [
    { title: 'New Project', icon: '➕', link: '/admin/projects/new' },
    { title: 'New Blog Post', icon: '✍️', link: '/admin/blog/new' },
    { title: 'View Messages', icon: '📨', link: '/admin/contacts' },
    { title: 'Settings', icon: '⚙️', link: '/admin/settings' },
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={stat.link}>
                <div className="bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl p-6 hover:border-black dark:hover:border-white hover:shadow-lg transition-all cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">{stat.title}</p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                    </div>
                    <div className="text-4xl opacity-60">{stat.icon}</div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action) => (
              <Link key={action.title} href={action.link}>
                <div className="bg-black dark:bg-white text-white dark:text-black rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer text-center">
                  <div className="text-3xl mb-2">{action.icon}</div>
                  <p className="text-sm font-medium">{action.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Coming Soon Notice */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="text-3xl">🚧</div>
            <div>
              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-2">
                Dashboard Under Construction
              </h3>
              <p className="text-blue-700 dark:text-blue-300 mb-4">
                The admin dashboard is being built! Features coming soon:
              </p>
              <ul className="space-y-2 text-sm text-blue-600 dark:text-blue-400">
                <li>✅ Authentication & Login</li>
                <li>🔄 Projects CRUD (Create, Read, Update, Delete)</li>
                <li>🔄 Blog Post Editor with MDX support</li>
                <li>🔄 Skills & Experience Management</li>
                <li>🔄 Contact Messages Viewer</li>
                <li>🔄 Newsletter Subscriber Management</li>
                <li>🔄 Analytics & Insights</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  )
}
