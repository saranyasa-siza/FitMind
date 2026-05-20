import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { Dumbbell, Zap, Target, TrendingUp } from 'lucide-react'

const features = [
  { icon: Zap, label: 'AI Workout Plans', color: 'text-yellow-400' },
  { icon: Target, label: 'Goal Tracking', color: 'text-primary-400' },
  { icon: TrendingUp, label: 'Progress Analytics', color: 'text-accent-cyan' },
  { icon: Dumbbell, label: 'Smart Diet Plans', color: 'text-accent-purple' },
]

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { signInWithGoogle, signUpEmail, signInEmail } = useAuth()
  const navigate = useNavigate()

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isLogin) await signInEmail(form.email, form.password)
      else await signUpEmail(form.email, form.password, form.name)
      navigate('/onboarding')
    } catch (err) {
      toast.error(err.message.replace('Firebase: ', '').replace(/\(.*\)/, ''))
    } finally { setLoading(false) }
  }

  const handleGoogle = async () => {
    try {
      await signInWithGoogle()
      navigate('/onboarding')
    } catch (err) { toast.error('Google sign-in failed') }
  }

  return (
    <div className="min-h-screen mesh-bg flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-center px-16 w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-accent-purple/10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center animate-glow">
              <Dumbbell className="w-6 h-6 text-white" />
            </div>
            <span className="text-3xl font-black gradient-text">FitMind</span>
          </div>
          <h1 className="text-5xl font-black text-white leading-tight mb-4">
            Your AI-Powered<br />
            <span className="gradient-text">Fitness Journey</span><br />
            Starts Here
          </h1>
          <p className="text-gray-400 text-lg mb-10">Personalized workouts, smart nutrition, and real-time AI coaching — all in one place.</p>
          <div className="grid grid-cols-2 gap-4">
            {features.map(({ icon: Icon, label, color }) => (
              <div key={label} className="glass rounded-xl p-4 flex items-center gap-3">
                <Icon className={`w-5 h-5 ${color}`} />
                <span className="text-sm font-medium text-gray-300">{label}</span>
              </div>
            ))}
          </div>
        </div>
        {/* Decorative orbs */}
        <div className="absolute top-20 right-10 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 left-10 w-48 h-48 bg-accent-purple/10 rounded-full blur-3xl animate-pulse-slow" />
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-cyan flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-black gradient-text">FitMind</span>
          </div>

          <div className="card">
            <h2 className="text-2xl font-bold text-white mb-1">{isLogin ? 'Welcome back' : 'Create account'}</h2>
            <p className="text-gray-400 text-sm mb-6">{isLogin ? 'Sign in to continue your fitness journey' : 'Start your transformation today'}</p>

            {/* Google */}
            <button onClick={handleGoogle} className="btn-ghost w-full flex items-center justify-center gap-3 mb-4">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-gray-500 text-xs">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <input name="name" value={form.name} onChange={handle} placeholder="Full name" className="input-field" required />
              )}
              <input name="email" type="email" value={form.email} onChange={handle} placeholder="Email address" className="input-field" required />
              <input name="password" type="password" value={form.password} onChange={handle} placeholder="Password" className="input-field" required minLength={6} />
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <p className="text-center text-gray-400 text-sm mt-4">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button onClick={() => setIsLogin(!isLogin)} className="text-primary-400 hover:text-primary-300 font-medium">
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
