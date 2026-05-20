import { useMemo } from 'react'
import { useWorkouts, useCalories } from '../hooks/useFirestore'
import { useAuth } from '../contexts/AuthContext'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { TrendingUp, Dumbbell, Flame, Trophy, Target, Calendar } from 'lucide-react'
import { format, subDays, startOfDay } from 'date-fns'

const COLORS = ['#22c55e', '#06b6d4', '#7c3aed', '#f97316']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass rounded-xl p-3 border border-white/10">
      <p className="text-gray-400 text-xs mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  )
}

export default function ProgressPage() {
  const { workouts } = useWorkouts()
  const { entries } = useCalories()
  const { profile } = useAuth()

  const last7Days = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i)
    const dateStr = format(date, 'MMM d')
    const dayWorkouts = workouts.filter(w => {
      const d = new Date(w.createdAt?.toDate?.() || w.date)
      return startOfDay(d).getTime() === startOfDay(date).getTime()
    })
    const dayCalories = entries.filter(e => {
      const d = new Date(e.createdAt?.toDate?.() || e.date)
      return startOfDay(d).getTime() === startOfDay(date).getTime()
    }).reduce((s, e) => s + (+e.calories || 0), 0)
    return {
      date: dateStr,
      workouts: dayWorkouts.length,
      calories: dayCalories,
      duration: dayWorkouts.reduce((s, w) => s + (+w.duration || 0), 0),
    }
  }), [workouts, entries])

  const categoryData = useMemo(() => {
    const counts = workouts.reduce((acc, w) => {
      acc[w.category] = (acc[w.category] || 0) + 1
      return acc
    }, {})
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [workouts])

  const totalWorkouts = workouts.length
  const totalCaloriesBurned = workouts.reduce((s, w) => s + (+w.calories || 0), 0)
  const avgDuration = workouts.length ? Math.round(workouts.reduce((s, w) => s + (+w.duration || 0), 0) / workouts.length) : 0
  const weeklyGoal = profile?.daysPerWeek || 4
  const thisWeek = workouts.filter(w => (Date.now() - new Date(w.createdAt?.toDate?.() || w.date).getTime()) < 7 * 86400000).length

  const stats = [
    { label: 'Total Workouts', value: totalWorkouts, icon: Dumbbell, color: 'text-primary-400', bg: 'bg-primary-500/10' },
    { label: 'Calories Burned', value: `${totalCaloriesBurned.toLocaleString()}`, icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/10' },
    { label: 'Avg Duration', value: `${avgDuration}m`, icon: Calendar, color: 'text-accent-cyan', bg: 'bg-cyan-500/10' },
    { label: 'Weekly Goal', value: `${thisWeek}/${weeklyGoal}`, icon: Target, color: 'text-accent-purple', bg: 'bg-purple-500/10' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title flex items-center gap-2">
          <TrendingUp className="w-7 h-7 text-accent-cyan" /> Progress Analytics
        </h1>
        <p className="section-sub">Track your fitness journey over time</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="stat-card">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl font-black text-white">{value}</p>
            <p className="text-gray-500 text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Weekly Workout Activity */}
      <div className="card">
        <h3 className="font-bold text-white mb-4">7-Day Workout Activity</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={last7Days}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="workouts" name="Workouts" fill="#22c55e" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calorie Trend */}
        <div className="card">
          <h3 className="font-bold text-white mb-4">Calorie Intake (7 Days)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={last7Days}>
              <defs>
                <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="calories" name="Calories" stroke="#f97316" fill="url(#calGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Workout Duration Trend */}
        <div className="card">
          <h3 className="font-bold text-white mb-4">Workout Duration (min)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={last7Days}>
              <defs>
                <linearGradient id="durGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="duration" name="Minutes" stroke="#06b6d4" fill="url(#durGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Breakdown */}
      {categoryData.length > 0 && (
        <div className="card">
          <h3 className="font-bold text-white mb-4">Workout Categories</h3>
          <div className="flex items-center gap-8">
            <ResponsiveContainer width={200} height={200}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3 flex-1">
              {categoryData.map((cat, i) => (
                <div key={cat.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-sm text-gray-300">{cat.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 progress-bar">
                      <div className="h-full rounded-full transition-all" style={{ width: `${(cat.value / totalWorkouts) * 100}%`, background: COLORS[i % COLORS.length] }} />
                    </div>
                    <span className="text-sm text-gray-400 w-8 text-right">{cat.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Achievement Badges */}
      <div className="card">
        <h3 className="font-bold text-white mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-400" /> Achievements
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'First Workout', icon: '🏋️', unlocked: totalWorkouts >= 1 },
            { label: '10 Workouts', icon: '💪', unlocked: totalWorkouts >= 10 },
            { label: '50 Workouts', icon: '🔥', unlocked: totalWorkouts >= 50 },
            { label: 'Week Streak', icon: '⚡', unlocked: thisWeek >= weeklyGoal },
            { label: 'Calorie Tracker', icon: '🥗', unlocked: entries.length >= 5 },
            { label: 'Consistent', icon: '🎯', unlocked: totalWorkouts >= 20 },
            { label: 'Iron Will', icon: '🏆', unlocked: totalWorkouts >= 100 },
            { label: 'Calorie Burner', icon: '🌟', unlocked: totalCaloriesBurned >= 5000 },
          ].map(a => (
            <div key={a.label} className={`p-4 rounded-xl border text-center transition-all ${a.unlocked ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-white/5 border-white/5 opacity-40'}`}>
              <span className="text-3xl block mb-2">{a.icon}</span>
              <p className="text-xs font-medium text-gray-300">{a.label}</p>
              {a.unlocked && <p className="text-xs text-yellow-400 mt-1">Unlocked!</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
