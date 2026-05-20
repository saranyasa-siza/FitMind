import { useState, useEffect, useRef } from 'react'
import { useWorkouts } from '../hooks/useFirestore'
import { Dumbbell, Plus, Trash2, Play, Pause, RotateCcw, Flame, Clock, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'

const categories = ['Strength', 'Cardio', 'HIIT', 'Yoga', 'Stretching', 'Sports', 'Other']
const presets = [
  { name: 'Push Day', exercises: ['Bench Press', 'Shoulder Press', 'Tricep Dips', 'Push-ups'] },
  { name: 'Pull Day', exercises: ['Pull-ups', 'Barbell Row', 'Bicep Curls', 'Face Pulls'] },
  { name: 'Leg Day', exercises: ['Squats', 'Deadlifts', 'Lunges', 'Leg Press'] },
  { name: 'Cardio', exercises: ['Running', 'Cycling', 'Jump Rope', 'Burpees'] },
]

export default function WorkoutsPage() {
  const { workouts, addWorkout, deleteWorkout } = useWorkouts()
  const [form, setForm] = useState({ name: '', category: 'Strength', duration: '', calories: '', notes: '', exercises: [] })
  const [showForm, setShowForm] = useState(false)
  const [timer, setTimer] = useState(0)
  const [running, setRunning] = useState(false)
  const [newEx, setNewEx] = useState('')
  const intervalRef = useRef(null)

  useEffect(() => {
    if (running) intervalRef.current = setInterval(() => setTimer(t => t + 1), 1000)
    else clearInterval(intervalRef.current)
    return () => clearInterval(intervalRef.current)
  }, [running])

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const addExercise = () => {
    if (!newEx.trim()) return
    setForm(p => ({ ...p, exercises: [...p.exercises, { name: newEx, sets: 3, reps: '10', weight: '' }] }))
    setNewEx('')
  }

  const updateEx = (i, k, v) => setForm(p => ({
    ...p, exercises: p.exercises.map((e, idx) => idx === i ? { ...e, [k]: v } : e)
  }))

  const loadPreset = (preset) => {
    setForm(p => ({ ...p, name: preset.name, exercises: preset.exercises.map(e => ({ name: e, sets: 3, reps: '10', weight: '' })) }))
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name) return toast.error('Add a workout name')
    try {
      await addWorkout({ ...form, duration: form.duration || Math.floor(timer / 60), date: new Date().toISOString() })
      setForm({ name: '', category: 'Strength', duration: '', calories: '', notes: '', exercises: [] })
      setShowForm(false)
      setTimer(0)
      setRunning(false)
      toast.success('Workout logged! 💪')
    } catch { toast.error('Failed to save workout') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Workout Tracker</h1>
          <p className="section-sub">Log and track your training sessions</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Log Workout
        </button>
      </div>

      {/* Timer */}
      <div className="card bg-gradient-to-r from-primary-500/10 to-accent-cyan/10 border-primary-500/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">Workout Timer</p>
            <p className="text-5xl font-black text-white font-mono">{fmt(timer)}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setRunning(!running)}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${running ? 'bg-red-500/20 border border-red-500/30 text-red-400' : 'bg-primary-500/20 border border-primary-500/30 text-primary-400'}`}>
              {running ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
            </button>
            <button onClick={() => { setTimer(0); setRunning(false) }}
              className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all">
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Presets */}
      <div>
        <p className="text-gray-400 text-sm mb-3">Quick Start Templates</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {presets.map(p => (
            <button key={p.name} onClick={() => loadPreset(p)}
              className="glass rounded-xl p-4 text-left hover:border-primary-500/30 transition-all group">
              <Dumbbell className="w-5 h-5 text-primary-400 mb-2" />
              <p className="font-medium text-white text-sm">{p.name}</p>
              <p className="text-xs text-gray-500 mt-1">{p.exercises.length} exercises</p>
            </button>
          ))}
        </div>
      </div>

      {/* Log Form */}
      {showForm && (
        <div className="card border-primary-500/20 animate-slide-up">
          <h3 className="font-bold text-white mb-4">New Workout Session</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Workout name" className="input-field" required />
              <select value={form.category} onChange={e => set('category', e.target.value)} className="input-field">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <input type="number" value={form.duration} onChange={e => set('duration', e.target.value)} placeholder="Duration" className="input-field pr-12" />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">min</span>
              </div>
              <div className="relative">
                <input type="number" value={form.calories} onChange={e => set('calories', e.target.value)} placeholder="Calories burned" className="input-field pr-14" />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">kcal</span>
              </div>
            </div>

            {/* Exercises */}
            <div>
              <p className="text-gray-400 text-sm mb-2">Exercises</p>
              <div className="space-y-2 mb-3">
                {form.exercises.map((ex, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2 items-center">
                    <span className="text-sm text-gray-300 col-span-1">{ex.name}</span>
                    <input type="number" value={ex.sets} onChange={e => updateEx(i, 'sets', e.target.value)} placeholder="Sets" className="input-field text-sm py-2" />
                    <input value={ex.reps} onChange={e => updateEx(i, 'reps', e.target.value)} placeholder="Reps" className="input-field text-sm py-2" />
                    <input value={ex.weight} onChange={e => updateEx(i, 'weight', e.target.value)} placeholder="kg" className="input-field text-sm py-2" />
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={newEx} onChange={e => setNewEx(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addExercise())} placeholder="Add exercise..." className="input-field flex-1" />
                <button type="button" onClick={addExercise} className="btn-ghost px-4 py-3">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Notes (optional)" className="input-field resize-none" rows={2} />
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1">Cancel</button>
              <button type="submit" className="btn-primary flex-1">Save Workout</button>
            </div>
          </form>
        </div>
      )}

      {/* Workout History */}
      <div className="card">
        <h3 className="font-bold text-white mb-4">Workout History</h3>
        {workouts.length === 0 ? (
          <div className="text-center py-12">
            <Dumbbell className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500">No workouts logged yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {workouts.map(w => (
              <div key={w.id} className="glass rounded-xl p-4 hover:border-white/20 transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
                      <Dumbbell className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{w.name}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="badge bg-primary-500/10 text-primary-400">{w.category}</span>
                        {w.duration && <span className="flex items-center gap-1 text-xs text-gray-500"><Clock className="w-3 h-3" />{w.duration} min</span>}
                        {w.calories && <span className="flex items-center gap-1 text-xs text-gray-500"><Flame className="w-3 h-3" />{w.calories} kcal</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">{new Date(w.createdAt?.toDate?.() || w.date).toLocaleDateString()}</span>
                    <button onClick={() => deleteWorkout(w.id)} className="text-gray-600 hover:text-red-400 transition-colors p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {w.exercises?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/5 grid grid-cols-2 gap-1">
                    {w.exercises.slice(0, 4).map((ex, i) => (
                      <span key={i} className="text-xs text-gray-500">• {ex.name} {ex.sets}×{ex.reps}</span>
                    ))}
                    {w.exercises.length > 4 && <span className="text-xs text-gray-600">+{w.exercises.length - 4} more</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
