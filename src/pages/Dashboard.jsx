import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useWorkouts } from '../hooks/useFirestore'
import { useCalories } from '../hooks/useFirestore'
import { Link } from 'react-router-dom'
import { Flame, Dumbbell, Target, TrendingUp, Zap, Brain, Droplets, Trophy, ChevronRight, Star } from 'lucide-react'
import { getMoodWorkout } from '../utils/gemini'
import toast from 'react-hot-toast'

const moods = [
  { emoji: '😤', label: 'Pumped', value: 'energetic and pumped up' },
  { emoji: '😴', label: 'Tired', value: 'tired and low energy' },
  { emoji: '😰', label: 'Stressed', value: 'stressed and anxious' },
  { emoji: '😊', label: 'Happy', value: 'happy and motivated' },
  { emoji: '😐', label: 'Neutral', value: 'neutral' },
]

export default function Dashboard() {
  const { user, profile } = useAuth()
  const { workouts } = useWorkouts()
  const { todayCalories } = useCalories()
  const [moodPlan, setMoodPlan] = useState(null)
  const [loadingMood, setLoadingMood] = useState(false)
  const [selectedMood, setSelectedMood] = useState(null)
  const [water, setWater] = useState(() => +localStorage.getItem('water_today') || 0)

  const streak = workouts.filter((w, i) => {
    const d = new Date(); d.setDate(d.getDate() - i)
    return new Date(w.createdAt?.toDate?.() || w.date).toDateString() === d.toDateString()
  }).length

  const weekWorkouts = workouts.filter(w => {
    const d = new Date(w.createdAt?.toDate?.() || w.date)
    return (Date.now() - d.getTime()) < 7 * 86400000
  }).length

  const targetCal = profile?.targetCalories || 2000
  const calPct = Math.min((todayCalories / targetCal) * 100, 100)

  const handleMood = async (mood) => {
    setSelectedMood(mood.value)
    setLoadingMood(true)
    try {
      const json = await getMoodWorkout(mood.value, profile?.fitnessLevel)
      setMoodPlan(json)
    } catch (e) {
      console.error(e)
      toast.error('Could not load mood workout')
    }
    finally { setLoadingMood(false) }
  }

  const addWater = () => {
    const next = water + 250
    setWater(next)
    localStorage.setItem('water_today', next)
  }

  const waterPct = Math.min((water / 2500) * 100, 100)

  const stats = [
    { label: "Today's Calories", value: todayCalories, unit: 'kcal', icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/10', pct: calPct },
    { label: 'Weekly Workouts', value: weekWorkouts, unit: `/ ${profile?.daysPerWeek || 4}`, icon: Dumbbell, color: 'text-primary-400', bg: 'bg-primary-500/10', pct: (weekWorkouts / (profile?.daysPerWeek || 4)) * 100 },
    { label: 'Current Streak', value: streak, unit: 'days', icon: Trophy, color: 'text-yellow-400', bg: 'bg-yellow-500/10', pct: (streak / 30) * 100 },
    { label: 'Hydration', value: (water / 1000).toFixed(1), unit: '/ 2.5L', icon: Droplets, color: 'text-accent-cyan', bg: 'bg-cyan-500/10', pct: waterPct },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-white">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.displayName?.split(' ')[0] || 'Athlete'} 👋
          </h1>
          <p className="text-gray-400 mt-1">
            {profile?.goal ? `Goal: ${profile.goal}` : 'Set your fitness goal to get started'}
          </p>
        </div>
        <div className="glass rounded-2xl px-5 py-3 flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Flame className="w-5 h-5 text-orange-400" />
            <span className="text-2xl font-black text-white">{streak}</span>
          </div>
          <div>
            <p className="text-xs text-gray-400">Day Streak</p>
            <div className="flex gap-0.5 mt-0.5">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className={`w-3 h-3 rounded-sm ${i < streak ? 'bg-orange-400' : 'bg-white/10'}`} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, unit, icon: Icon, color, bg, pct }) => (
          <div key={label} className="stat-card">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-2xl font-black text-white">{value}</span>
              <span className="text-gray-400 text-sm">{unit}</span>
            </div>
            <p className="text-gray-500 text-xs mb-2">{label}</p>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mood Workout */}
        <div className="card lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-5 h-5 text-accent-purple" />
            <h3 className="font-bold text-white">Mood-Based Workout</h3>
            <span className="badge bg-accent-purple/20 text-accent-purple ml-auto">AI</span>
          </div>
          <p className="text-gray-400 text-sm mb-4">How are you feeling today?</p>
          <div className="flex gap-3 mb-4 flex-wrap">
            {moods.map(m => (
              <button key={m.value} onClick={() => handleMood(m)}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${selectedMood === m.value ? 'border-accent-purple bg-accent-purple/10' : 'border-white/10 bg-white/5 hover:border-white/20'}`}>
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-xs text-gray-400">{m.label}</span>
              </button>
            ))}
          </div>
          {loadingMood && (
            <div className="flex items-center gap-3 p-4 glass rounded-xl">
              <div className="w-5 h-5 border-2 border-accent-purple border-t-transparent rounded-full animate-spin" />
              <span className="text-gray-400 text-sm">Generating your mood workout...</span>
            </div>
          )}
          {moodPlan && !loadingMood && (
            <div className="glass rounded-xl p-4 border border-accent-purple/20">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-white">{moodPlan.title}</h4>
                <span className="badge bg-accent-purple/20 text-accent-purple">{moodPlan.duration}</span>
              </div>
              <p className="text-gray-400 text-sm mb-3 italic">"{moodPlan.motivation}"</p>
              <div className="space-y-2">
                {moodPlan.exercises?.slice(0, 4).map((ex, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">{ex.name}</span>
                    <span className="text-gray-500">{ex.duration}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" /> Quick Actions
            </h3>
            <div className="space-y-2">
              {[
                { to: '/workouts', label: 'Log Workout', icon: Dumbbell, color: 'text-primary-400' },
                { to: '/calories', label: 'Track Meal', icon: Flame, color: 'text-orange-400' },
                { to: '/ai-plan', label: 'Generate Plan', icon: Brain, color: 'text-accent-purple' },
                { to: '/progress', label: 'View Progress', icon: TrendingUp, color: 'text-accent-cyan' },
              ].map(({ to, label, icon: Icon, color }) => (
                <Link key={to} to={to} className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all group">
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${color}`} />
                    <span className="text-sm text-gray-300 group-hover:text-white">{label}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400" />
                </Link>
              ))}
            </div>
          </div>

          {/* Water Tracker */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Droplets className="w-5 h-5 text-accent-cyan" /> Hydration
              </h3>
              <span className="text-accent-cyan font-bold text-sm">{(water / 1000).toFixed(2)}L</span>
            </div>
            <div className="flex gap-1 mb-3">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className={`flex-1 h-8 rounded-md transition-all ${i < Math.floor(water / 250) ? 'bg-accent-cyan' : 'bg-white/10'}`} />
              ))}
            </div>
            <button onClick={addWater} className="w-full py-2 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 text-accent-cyan text-sm font-medium hover:bg-accent-cyan/20 transition-all">
              + 250ml
            </button>
          </div>
        </div>
      </div>

      {/* Recent Workouts */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400" /> Recent Activity
          </h3>
          <Link to="/workouts" className="text-primary-400 text-sm hover:text-primary-300 flex items-center gap-1">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        {workouts.length === 0 ? (
          <div className="text-center py-8">
            <Dumbbell className="w-12 h-12 text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500">No workouts yet. Start your first session!</p>
            <Link to="/workouts" className="btn-primary inline-flex mt-4 text-sm">Log Workout</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {workouts.slice(0, 5).map(w => (
              <div key={w.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
                    <Dumbbell className="w-4 h-4 text-primary-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{w.name}</p>
                    <p className="text-xs text-gray-500">{w.duration} min • {w.calories} kcal</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500">{new Date(w.createdAt?.toDate?.() || w.date).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
