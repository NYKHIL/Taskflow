import { useState, useEffect, useCallback } from 'react'
import { tasksAPI } from '../services/api'
import toast from 'react-hot-toast'

export const useTasks = () => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  })

  const fetchTasks = useCallback(async (params = {}) => {
    try {
      setLoading(true)
      const queryParams = { ...filters, ...params }
      const response = await tasksAPI.getTasks(queryParams)
      
      setTasks(response.data.tasks)
      setPagination(response.data.pagination)
    } catch (error) {
      toast.error('Failed to fetch tasks')
      console.error('Fetch tasks error:', error)
    } finally {
      setLoading(false)
    }
  }, [filters])

  const createTask = async (taskData) => {
    try {
      const response = await tasksAPI.createTask(taskData)
      setTasks(prev => [response.data.task, ...prev])
      toast.success('Task created successfully!')
      return { success: true, task: response.data.task }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create task'
      toast.error(message)
      return { success: false, message }
    }
  }

  const updateTask = async (id, taskData) => {
    try {
      const response = await tasksAPI.updateTask(id, taskData)
      setTasks(prev => 
        prev.map(task => 
          task._id === id ? response.data.task : task
        )
      )
      toast.success('Task updated successfully!')
      return { success: true, task: response.data.task }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update task'
      toast.error(message)
      return { success: false, message }
    }
  }

  const deleteTask = async (id) => {
    try {
      await tasksAPI.deleteTask(id)
      setTasks(prev => prev.filter(task => task._id !== id))
      toast.success('Task deleted successfully!')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete task'
      toast.error(message)
      return { success: false, message }
    }
  }

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  const resetFilters = () => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    })
  }

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  return {
    tasks,
    loading,
    pagination,
    filters,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    updateFilters,
    resetFilters
  }
}