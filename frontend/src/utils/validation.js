import { z } from 'zod'

// Auth validation schemas
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email'),
  password: z
    .string()
    .min(1, 'Password is required')
})

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters'),
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one lowercase letter, one uppercase letter, and one number'
    )
})

export const profileSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters'),
  avatar: z
    .string()
    .url('Please enter a valid URL')
    .optional()
    .or(z.literal(''))
})

// Task validation schemas
export const taskSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(100, 'Title cannot exceed 100 characters'),
  description: z
    .string()
    .max(500, 'Description cannot exceed 500 characters')
    .optional(),
  status: z
    .enum(['pending', 'in-progress', 'completed'])
    .optional(),
  priority: z
    .enum(['low', 'medium', 'high'])
    .optional(),
  dueDate: z
    .string()
    .optional()
    .refine((date) => {
      if (!date) return true
      return !isNaN(Date.parse(date))
    }, 'Please enter a valid date'),
  tags: z
    .array(z.string())
    .optional()
})

// Utility functions
export const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const formatDateTime = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const getStatusColor = (status) => {
  switch (status) {
    case 'completed':
      return 'badge-success'
    case 'in-progress':
      return 'badge-warning'
    case 'pending':
    default:
      return 'badge-secondary'
  }
}

export const getPriorityColor = (priority) => {
  switch (priority) {
    case 'high':
      return 'badge-danger'
    case 'medium':
      return 'badge-warning'
    case 'low':
    default:
      return 'badge-primary'
  }
}