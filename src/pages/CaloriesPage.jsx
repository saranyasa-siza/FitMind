import { useState } from 'react'
import { useCalories } from '../hooks/useFirestore'
import { useAuth } from '../contexts/AuthContext'
import { Flame, Plus, Trash2, Search, Apple, Coffee, Sun, Moon } from 'lucide-react'
import toast from 'react-hot-toast'

const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack']
const quickFoods = [
  { name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Brown Rice (100g)', calories: 216, protein: 4.5, carbs: 45, fat: 1.8 },
  { name: 'Egg', calories: 78, protein: 6, carbs: 0.6, fat: 5 },
  { name: 'Oats (100g)', calories: 389, protein: 17, carbs: 66, fat: 7 },
  { name: 'Salmon (100g)', calories: 208, protein: 20, carbs: 0, fat: 13 },
  { name: 'Greek Yogurt (100g)', calories: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  { name: 'Almonds (30g)', calories: 174, protein: 6, carbs: 6, fat: 15 },
]

const mealIcons = { Breakfast: Sun, Lunch: Coffee, Dinner: Moon, Snack: Apple }

export default function CaloriesPage() {
  const { entries, addEntry, deleteEntry, todayCalories } = useCalories()
  const { profile } = useAuth()
  const [form, setForm] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '', mealType: 'Breakfast', quantity: 1 })
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)

  const target = profile?.targetCalories || 2000
  const remaining = target - todayCalories
  const pct = Math.min((todayCalories / target) * 100, 100)

  const todayEntries = entries.filter(e => new Date(e.date || e.createdAt?.toDate?.()).toDateString() === new Date().toDateString())

  const macros = todayEntries.reduce((acc, e) => ({
    protein: acc.protein + (+e.protein || 0),
    carbs: acc.carbs + (+e.carbs || 0),
    fat: acc.fat + (+e.fat || 0),
  }), { protein: 0, carbs: 0, fat: 0 })

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.calories) return toast.error('Name and calories required')
    try {
      await addEntry({ ...form, calories: +form.calories, protein: +form.protein, carbs: +form.carbs, fat: +form.fat, date: new Date().toISOString() })
      setForm({ name: '', calories: '', protein: '', carbs: '', fat: '', mealType: 'Breakfast', quantity: 1 })
      setShowForm(false)
      toast.success('Meal logged! 🍽️')
    } catch { toast.error('Failed to log meal') }
  }

  const quickAdd = (food) => {
    addEntry({ ...food, mealType: 'Snack', quantity: 1, date: new Date().toISOString() })
    toast.success(`${food.name} added!`)
  }

  const filtered = quickFoods.filter(f => f.name.toLowerCase().includes(search.toLowerCase()))

  const byMeal = mealTypes.reduce((acc, m) => {
    acc[m] = todayEntries.filter(e => e.mealType === m)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Calorie Counter</h1>
          <p className="section-sub">Track your daily nutrition intake</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Log Meal
        </button>
      </div>

      {/* Calorie Ring */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="card lg:col-span-1 flex flex-col items-center justify-center">
          <div className="relative w-36 h-36 mb-4">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
              <circle cx="50" cy="50" r="40" fill="none" stroke="url(#grad)" strokeWidth="10"
                strokeDasharray={`${pct * 2.51} 251`} strokeLinecap="round" />
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22c55e" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black text-white">{todayCalories}</span>
              <span className="text-xs text-gray-400">eaten</span>
            </div>
          </div>
          <p className="text-sm text-gray-400">of <span className="text-white font-bold">{target}</span> kcal</p>
          <p className={`text-sm font-semibold mt-1 ${remaining >= 0 ? 'text-primary-400' : 'text-red-400'}`}>
            {remaining >= 0 ? `${remaining} remaining` : `${Math.abs(remaining)} over`}
          </p>
        </div>

        {/* Macros */}
        {[
          { label: 'Protein', value: macros.protein, target: 150, color: 'from-blue-500 to-blue-400', unit: 'g' },
          { label: 'Carbs', value: macros.carbs, target: 250, color: 'from-yellow-500 to-yellow-400', unit: 'g' },
          { label: 'Fat', value: macros.fat, target: 65, color: 'from-red-500 to-red-400', unit: 'g' },
        ].map(m => (
          <div key={m.label} className="stat-card">
            <p className="text-gray-400 text-sm mb-2">{m.label}</p>
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-3xl font-black text-white">{Math.round(m.value)}</span>
              <span className="text-gray-400 text-sm">{m.unit}</span>
            </div>
            <div className="progress-bar">
              <div className={`h-full rounded-full bg-gradient-to-r ${m.color} transition-all duration-700`}
                style={{ width: `${Math.min((m.value / m.target) * 100, 100)}%` }} />
            </div>
            <p className="text-xs text-gray-600 mt-1">Target: {m.target}{m.unit}</p>
          </div>
        ))}
      </div>

      {/* Log Form */}
      {showForm && (
        <div className="card border-primary-500/20 animate-slide-up">
          <h3 className="font-bold text-white mb-4">Log a Meal</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Food name" className="input-field" required />
              <select value={form.mealType} onChange={e => set('mealType', e.target.value)} className="input-field">
                {mealTypes.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {[['Calories', 'calories', 'kcal'], ['Protein', 'protein', 'g'], ['Carbs', 'carbs', 'g'], ['Fat', 'fat', 'g']].map(([label, key, unit]) => (
                <div key={key} className="relative">
                  <input type="number" value={form[key]} onChange={e => set(key, e.target.value)} placeholder={label} className="input-field pr-8 text-sm" required={key === 'calories'} />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 text-xs">{unit}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1">Cancel</button>
              <button type="submit" className="btn-primary flex-1">Add Meal</button>
            </div>
          </form>
        </div>
      )}

      {/* Quick Add */}
      <div className="card">
        <h3 className="font-bold text-white mb-3 flex items-center gap-2">
          <Search className="w-5 h-5 text-primary-400" /> Quick Add Foods
        </h3>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search foods..." className="input-field mb-4" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {filtered.map(f => (
            <button key={f.name} onClick={() => quickAdd(f)}
              className="glass rounded-xl p-3 text-left hover:border-primary-500/30 transition-all group">
              <p className="text-sm font-medium text-white group-hover:text-primary-400 transition-colors">{f.name}</p>
              <p className="text-xs text-gray-500 mt-1">{f.calories} kcal</p>
              <p className="text-xs text-gray-600">P:{f.protein}g C:{f.carbs}g F:{f.fat}g</p>
            </button>
          ))}
        </div>
      </div>

      {/* Today's Meals by Type */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {mealTypes.map(meal => {
          const Icon = mealIcons[meal]
          const items = byMeal[meal]
          const total = items.reduce((s, e) => s + (+e.calories || 0), 0)
          return (
            <div key={meal} className="card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Icon className="w-5 h-5 text-primary-400" />
                  <h4 className="font-semibold text-white">{meal}</h4>
                </div>
                <span className="text-sm text-gray-400">{total} kcal</span>
              </div>
              {items.length === 0 ? (
                <p className="text-gray-600 text-sm">Nothing logged yet</p>
              ) : (
                <div className="space-y-2">
                  {items.map(e => (
                    <div key={e.id} className="flex items-center justify-between">
                      <span className="text-sm text-gray-300">{e.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">{e.calories} kcal</span>
                        <button onClick={() => deleteEntry(e.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
