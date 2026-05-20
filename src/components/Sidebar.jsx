import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Dumbbell, LayoutDashboard, Flame, Apple, Brain, TrendingUp, Droplets, LogOut, Settings, MessageCircle, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/workouts', icon: Dumbbell, label: 'Workouts' },
  { to: '/calories', icon: Flame, label: 'Calories' },
  { to: '/diet', icon: Apple, label: 'Diet Plan' },
  { to: '/ai-plan', icon: Brain, label: 'AI Planner' },
  { to: '/progress', icon: TrendingUp, label: 'Progress' },
  { to: '/hydration', icon: Droplets, label: 'Hydration' },
  { to: '/ai-chat', icon: MessageCircle, label: 'AI Coach' },
]

export default function Sidebar() {
  const { user, profile, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out')
    navigate('/auth')
  }

  return (
    <aside className="w-64 h-screen glass-dark border-r border-white/5 flex flex-col fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center animate-glow">
            <Dumbbell className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-black gradient-text">FitMind</span>
            <div className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-yellow-400" />
              <span className="text-xs text-yellow-400 font-medium">AI Powered</span>
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Icon className="w-5 h-5" />
            <span className="text-sm font-medium">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-sm font-bold text-white">
            {(user?.displayName || user?.email || 'U')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.displayName || 'User'}</p>
            <p className="text-xs text-gray-500 truncate">{profile?.goal || 'Set your goal'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <NavLink to="/settings" className="nav-item flex-1 justify-center py-2">
            <Settings className="w-4 h-4" />
          </NavLink>
          <button onClick={handleLogout} className="nav-item flex-1 justify-center py-2 hover:text-red-400">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
