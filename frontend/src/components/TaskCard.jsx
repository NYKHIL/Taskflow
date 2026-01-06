import { useState } from 'react'
import { 
  Calendar, 
  Clock, 
  Edit3, 
  Trash2, 
  MoreVertical,
  Tag
} from 'lucide-react'
import { formatDate, getStatusColor, getPriorityColor } from '../utils/validation'
import { clsx } from 'clsx'

const TaskCard = ({ task, onEdit, onDelete }) => {
  const [showActions, setShowActions] = useState(false)

  const handleEdit = () => {
    onEdit(task)
    setShowActions(false)
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task._id)
    }
    setShowActions(false)
  }

  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="card-content">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-gray-900 line-clamp-2 flex-1 mr-2">
            {task.title}
          </h3>
          
          <div className="relative">
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            
            {showActions && (
              <div className="absolute right-0 mt-1 w-32 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200">
                <button
                  onClick={handleEdit}
                  className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {task.description}
          </p>
        )}

        {/* Tags */}
        {task.tags && task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {task.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
              >
                <Tag className="h-3 w-3 mr-1" />
                {tag}
              </span>
            ))}
            {task.tags.length > 3 && (
              <span className="text-xs text-gray-500">
                +{task.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Status and Priority */}
        <div className="flex items-center gap-2 mb-3">
          <span className={clsx('badge', getStatusColor(task.status))}>
            {task.status}
          </span>
          <span className={clsx('badge', getPriorityColor(task.priority))}>
            {task.priority}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            {formatDate(task.createdAt)}
          </div>
          
          {task.dueDate && (
            <div className="flex items-center">
              <Calendar className="h-3 w-3 mr-1" />
              <span className={clsx({
                'text-red-600': new Date(task.dueDate) < new Date(),
                'text-yellow-600': new Date(task.dueDate) < new Date(Date.now() + 24 * 60 * 60 * 1000)
              })}>
                Due {formatDate(task.dueDate)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TaskCard