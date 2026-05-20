import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { generateDietPlan } from '../utils/gemini'
import { Apple, Brain, Zap, Flame, Droplets, Leaf } from 'lucide-react'
import toast from 'react-hot-toast'

const mealColors = {
  Breakfast: 'from-yellow-500/20 to-orange-500/20 border-yellow-500/20',
  Lunch: 'from-green-500/20 to-emerald-500/20 border-green-500/20',
  Dinner: 'from-blue-500/20 to-indigo-500/20 border-blue-500/20',
  Snack: 'from-purple-500/20 to-pink-500/20 border-purple-500/20',
}

export default function DietPage() {
  const { profile } = useAuth()
  const [dietPlan, setDietPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [config, setConfig] = useState({
    dietType: profile?.dietType || 'Balanced',
    calories: profile?.targetCalories || 2000,
    allergies: profile?.allergies || '',
    goal: profile?.goal || 'Stay Healthy',
  })

  const generate = async () => {
    setLoading(true)
    setDietPlan(null)
    try {
      const json = await generateDietPlan({ ...profile, ...config })
      setDietPlan(json)
      toast.success('Diet plan ready! 🥗')
    } catch (e) {
      console.error(e)
      toast.error('Failed to generate diet plan')
    }
    finally { setLoading(false) }
  }

  const totalCals = dietPlan?.meals?.reduce((s, m) => s + (m.totalCalories || 0), 0) || 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="section-title flex items-center gap-2">
          <Apple className="w-7 h-7 text-primary-400" /> Diet Planner
        </h1>
        <p className="section-sub">AI-powered personalized nutrition recommendations</p>
      </div>

      {/* Config */}
      <div className="card border-primary-500/20">
        <h3 className="font-bold text-white mb-4 flex items-center gap-2">
          <Brain className="w-5 h-5 text-accent-purple" /> Customize Your Diet
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Diet Type</label>
            <select value={config.dietType} onChange={e => setConfig(p => ({ ...p, dietType: e.target.value }))} className="input-field">
              {['Balanced', 'Vegetarian', 'Vegan', 'Keto', 'Paleo', 'High Protein', 'Mediterranean'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Goal</label>
            <select value={config.goal} onChange={e => setConfig(p => ({ ...p, goal: e.target.value }))} className="input-field">
              {['Lose Weight', 'Build Muscle', 'Maintain Weight', 'Improve Energy', 'Stay Healthy'].map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Daily Calories</label>
            <input type="number" value={config.calories} onChange={e => setConfig(p => ({ ...p, calories: e.target.value }))} className="input-field" placeholder="2000" />
          </div>
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Allergies</label>
            <input value={config.allergies} onChange={e => setConfig(p => ({ ...p, allergies: e.target.value }))} className="input-field" placeholder="nuts, dairy..." />
          </div>
        </div>
        <button onClick={generate} disabled={loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
          {loading ? (
            <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating...</>
          ) : (
            <><Zap className="w-4 h-4" /> Generate Diet Plan</>
          )}
        </button>
      </div>

      {loading && (
        <div className="card flex flex-col items-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-primary-500/20 flex items-center justify-center mb-4 animate-float">
            <Apple className="w-8 h-8 text-primary-400" />
          </div>
          <p className="text-white font-semibold mb-2">Crafting your nutrition plan...</p>
          <p className="text-gray-400 text-sm">Analyzing macros, preferences, and goals</p>
        </div>
      )}

      {dietPlan && !loading && (
        <div className="space-y-4 animate-slide-up">
          {/* Macro Summary */}
          <div className="grid grid-cols-4 gap-4">
            <div className="stat-card text-center">
              <Flame className="w-6 h-6 text-orange-400 mx-auto mb-2" />
              <p className="text-2xl font-black text-white">{totalCals}</p>
              <p className="text-gray-400 text-xs">Total Calories</p>
            </div>
            {[
              { label: 'Protein', value: dietPlan.macros?.protein, unit: 'g', color: 'text-blue-400', icon: '🥩' },
              { label: 'Carbs', value: dietPlan.macros?.carbs, unit: 'g', color: 'text-yellow-400', icon: '🌾' },
              { label: 'Fat', value: dietPlan.macros?.fat, unit: 'g', color: 'text-red-400', icon: '🥑' },
            ].map(m => (
              <div key={m.label} className="stat-card text-center">
                <span className="text-2xl mb-2 block">{m.icon}</span>
                <p className={`text-2xl font-black ${m.color}`}>{m.value}{m.unit}</p>
                <p className="text-gray-400 text-xs">{m.label}</p>
              </div>
            ))}
          </div>

          {/* Meals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {dietPlan.meals?.map((meal, i) => (
              <div key={i} className={`card bg-gradient-to-br ${mealColors[meal.name] || 'from-white/5 to-white/5 border-white/10'}`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-white">{meal.name}</h4>
                    <p className="text-gray-400 text-xs">{meal.time}</p>
                  </div>
                  <span className="badge bg-white/10 text-white">{meal.totalCalories} kcal</span>
                </div>
                <div className="space-y-2">
                  {meal.foods?.map((food, j) => (
                    <div key={j} className="flex items-center justify-between p-2 rounded-lg bg-black/20">
                      <div>
                        <p className="text-sm font-medium text-white">{food.item}</p>
                        <p className="text-xs text-gray-400">{food.portion}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-white">{food.calories} kcal</p>
                        <p className="text-xs text-gray-500">P:{food.protein}g C:{food.carbs}g F:{food.fat}g</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Tips */}
          {dietPlan.tips?.length > 0 && (
            <div className="card border-primary-500/20">
              <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                <Leaf className="w-5 h-5 text-primary-400" /> Nutrition Tips
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                {dietPlan.tips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-white/5">
                    <span className="text-primary-400 text-sm mt-0.5">✓</span>
                    <p className="text-sm text-gray-300">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
