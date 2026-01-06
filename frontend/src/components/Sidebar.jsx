import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  CheckSquare, 
  User,
  BarChart3
} from 'lucide-react'
import { clsx } from 'clsx'

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard
  },
  {
    name: 'Tasks',
    href: '/dashboard',
    icon: CheckSquare
  },
  {
    name: 'Profile',
    href: '/profile',
    icon: User
  },
  {
    name: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    disabled: true
  }
]

const Sidebar = () => {
  const location = useLocation()

  return (
    <div className="hidden lg:flex lg:flex-shrink-0">
      <div className="flex flex-col w-64">
        <div className="flex flex-col flex-grow bg-white pt-20 pb-4 overflow-y-auto border-r border-gray-200">
          <div className="flex-grow flex flex-col">
            <nav className="flex-1 px-4 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.href
                
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={clsx(
                      'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                      {
                        'bg-primary-50 border-r-2 border-primary-600 text-primary-700': isActive,
                        'text-gray-600 hover:bg-gray-50 hover:text-gray-900': !isActive && !item.disabled,
                        'text-gray-400 cursor-not-allowed': item.disabled
                      }
                    )}
                    onClick={(e) => item.disabled && e.preventDefault()}
                  >
                    <Icon
                      className={clsx(
                        'mr-3 h-5 w-5 flex-shrink-0',
                        {
                          'text-primary-600': isActive,
                          'text-gray-400 group-hover:text-gray-500': !isActive && !item.disabled,
                          'text-gray-300': item.disabled
                        }
                      )}
                    />
                    {item.name}
                    {item.disabled && (
                      <span className="ml-auto text-xs text-gray-400">Soon</span>
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>
          
          {/* Footer */}
          <div className="flex-shrink-0 px-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-2">
                Need Help?
              </h3>
              <p className="text-xs text-gray-600 mb-3">
                Check out our documentation and tutorials.
              </p>
              <button className="w-full btn-outline text-xs py-2">
                View Docs
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar