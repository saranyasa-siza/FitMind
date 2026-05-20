import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { generateWorkoutPlan } from '../utils/gemini'
import { Brain, Zap, Dumbbell, Clock, Flame, ChevronDown, ChevronUp, Download } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AIPlanPage() {
  const { profile } = useAuth()
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState({})
  const [overrides, setOverrides] = useState({
    goal: profile?.goal || '',
    fitnessLevel: profile?.fitnessLevel || 'Intermediate',
    daysPerWeek: profile?.daysPerWeek || 4,
    equipment: 'Full Gym',
    focus: '',
  })

  const equipmentOptions = ['Full Gym', 'Home (Dumbbells)', 'Bodyweight Only', 'Resistance Bands', 'Minimal Equipment']
  const focusOptions = ['Hypertrophy', 'Strength', 'Fat Loss', 'Endurance', 'Functional', 'Athletic']

  const generate = async () => {
    setLoading(true)
    setPlan(null)
    try {
      const json = await generateWorkoutPlan({ ...profile, ...overrides })
      setPlan(json)
      toast.success('Workout plan generated! 🎯')
    } catch (e) {
      console.error(e)
      toast.error('Failed to generate plan. Check your Gemini API key.')
    } finally { setLoading(false) }
  }

  const toggle = (day) => setExpanded(p => ({ ...p, [day]: !p[day] }))

  const totalCalories = plan?.plan?.reduce((sum, day) =>
    sum + day.exercises.reduce((s, ex) => s + (ex.calories || 0), 0), 0) || 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title flex items-center gap-2">
          <Brain className="w-7 h-7 text-accent-purple" /> AI Workout Planner
        </h1>
        <p className="section-sub">Gemini AI generates a personalized plan just for you</p>
      </div>

      {/* Config */}
      <div className="card border-accent-purple/20">
        <h3 className="font-bold text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400" /> Customize Your Plan
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Goal</label>
            <input value={overrides.goal} onChange={e => setOverrides(p => ({ ...p, goal: e.target.value }))} className="input-field" placeholder="e.g. Build Muscle" />
          </div>
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Fitness Level</label>
            <select value={overrides.fitnessLevel} onChange={e => setOverrides(p => ({ ...p, fitnessLevel: e.target.value }))} className="input-field">
              {['Beginner', 'Intermediate', 'Advanced', 'Athlete'].map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Days/Week: <span className="text-primary-400 font-bold">{overrides.daysPerWeek}</span></label>
            <input type="range" min={2} max={6} value={overrides.daysPerWeek} onChange={e => setOverrides(p => ({ ...p, daysPerWeek: +e.target.value }))} className="w-full accent-primary-500 mt-2" />
          </div>
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Equipment</label>
            <select value={overrides.equipment} onChange={e => setOverrides(p => ({ ...p, equipment: e.target.value }))} className="input-field">
              {equipmentOptions.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Focus (optional)</label>
            <select value={overrides.focus} onChange={e => setOverrides(p => ({ ...p, focus: e.target.value }))} className="input-field">
              <option value="">Auto</option>
              {focusOptions.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <button onClick={generate} disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
          {loading ? (
            <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating with Gemini AI...</>
          ) : (
            <><Brain className="w-4 h-4" /> Generate My Plan</>
          )}
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="card flex flex-col items-center justify-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-accent-purple/20 flex items-center justify-center mb-4 animate-pulse">
            <Brain className="w-8 h-8 text-accent-purple" />
          </div>
          <p className="text-white font-semibold mb-2">Gemini AI is crafting your plan...</p>
          <p className="text-gray-400 text-sm">Analyzing your profile and generating optimal workouts</p>
          <div className="flex gap-1 mt-4">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-accent-purple animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
          </div>
        </div>
      )}

      {/* Plan Output */}
      {plan && !loading && (
        <div className="space-y-4 animate-slide-up">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="stat-card text-center">
              <Dumbbell className="w-6 h-6 text-primary-400 mx-auto mb-2" />
              <p className="text-2xl font-black text-white">{plan.plan?.length}</p>
              <p className="text-gray-400 text-xs">Training Days</p>
            </div>
            <div className="stat-card text-center">
              <Flame className="w-6 h-6 text-orange-400 mx-auto mb-2" />
              <p className="text-2xl font-black text-white">{totalCalories}</p>
              <p className="text-gray-400 text-xs">Weekly Calories</p>
            </div>
            <div className="stat-card text-center">
              <Clock className="w-6 h-6 text-accent-cyan mx-auto mb-2" />
              <p className="text-2xl font-black text-white">~60</p>
              <p className="text-gray-400 text-xs">Min/Session</p>
            </div>
          </div>

          {/* Tips */}
          {plan.tips?.length > 0 && (
            <div className="card border-accent-purple/20">
              <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-400" /> AI Tips
              </h3>
              <ul className="space-y-2">
                {plan.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                    <span className="text-primary-400 mt-0.5">•</span> {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Days */}
          {plan.plan?.map((day, i) => (
            <div key={i} className="card hover:border-primary-500/30 transition-all">
              <button onClick={() => toggle(day.day)} className="w-full flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
                    <span className="text-primary-400 font-bold text-sm">{i + 1}</span>
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-white">{day.day}</p>
                    <p className="text-gray-400 text-sm">{day.focus} • {day.exercises?.length} exercises</p>
                  </div>
                </div>
                {expanded[day.day] ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
              </button>

              {expanded[day.day] && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <div className="space-y-3">
                    {day.exercises?.map((ex, j) => (
                      <div key={j} className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                        <div>
                          <p className="text-sm font-medium text-white">{ex.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{ex.sets} sets × {ex.reps} • Rest: {ex.rest}</p>
                        </div>
                        {ex.calories && (
                          <span className="badge bg-orange-500/10 text-orange-400">{ex.calories} kcal</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
