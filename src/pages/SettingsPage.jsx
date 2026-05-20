import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Settings, User, Target, Bell, Shield, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { user, profile, saveProfile } = useAuth()
  const [form, setForm] = useState({
    age: profile?.age || '',
    weight: profile?.weight || '',
    height: profile?.height || '',
    goal: profile?.goal || '',
    fitnessLevel: profile?.fitnessLevel || '',
    daysPerWeek: profile?.daysPerWeek || 4,
    dietType: profile?.dietType || '',
    targetCalories: profile?.targetCalories || '',
    allergies: profile?.allergies || '',
  })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSave = async () => {
    setSaving(true)
    try {
      await saveProfile(form)
      toast.success('Profile updated!')
    } catch { toast.error('Failed to save') }
    finally { setSaving(false) }
  }

  const bmi = form.weight && form.height ? (form.weight / ((form.height / 100) ** 2)).toFixed(1) : null
  const bmiCategory = bmi ? bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese' : null

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="section-title flex items-center gap-2">
          <Settings className="w-7 h-7 text-gray-400" /> Settings
        </h1>
        <p className="section-sub">Manage your profile and preferences</p>
      </div>

      {/* Profile Card */}
      <div className="card">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-2xl font-black text-white">
            {(user?.displayName || user?.email || 'U')[0].toUpperCase()}
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">{user?.displayName || 'User'}</h3>
            <p className="text-gray-400 text-sm">{user?.email}</p>
            {bmi && (
              <span className={`badge mt-1 ${bmiCategory === 'Normal' ? 'bg-primary-500/20 text-primary-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                BMI: {bmi} ({bmiCategory})
              </span>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="font-semibold text-white flex items-center gap-2"><User className="w-4 h-4 text-primary-400" /> Personal Info</h4>
          <div className="grid grid-cols-3 gap-4">
            {[['Age', 'age', 'years'], ['Weight', 'weight', 'kg'], ['Height', 'height', 'cm']].map(([label, key, unit]) => (
              <div key={key} className="relative">
                <label className="text-gray-400 text-xs mb-1 block">{label}</label>
                <input type="number" value={form[key]} onChange={e => set(key, e.target.value)} className="input-field pr-10" />
                <span className="absolute right-3 bottom-3 text-gray-600 text-xs">{unit}</span>
              </div>
            ))}
          </div>

          <h4 className="font-semibold text-white flex items-center gap-2 pt-2"><Target className="w-4 h-4 text-primary-400" /> Fitness Goals</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Primary Goal</label>
              <select value={form.goal} onChange={e => set('goal', e.target.value)} className="input-field">
                <option value="">Select goal</option>
                {['Lose Weight', 'Build Muscle', 'Improve Endurance', 'Stay Healthy', 'Increase Flexibility'].map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Fitness Level</label>
              <select value={form.fitnessLevel} onChange={e => set('fitnessLevel', e.target.value)} className="input-field">
                <option value="">Select level</option>
                {['Beginner', 'Intermediate', 'Advanced', 'Athlete'].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Days/Week: <span className="text-primary-400 font-bold">{form.daysPerWeek}</span></label>
              <input type="range" min={2} max={6} value={form.daysPerWeek} onChange={e => set('daysPerWeek', +e.target.value)} className="w-full accent-primary-500 mt-2" />
            </div>
            <div className="relative">
              <label className="text-gray-400 text-xs mb-1 block">Daily Calorie Target</label>
              <input type="number" value={form.targetCalories} onChange={e => set('targetCalories', e.target.value)} className="input-field pr-14" />
              <span className="absolute right-3 bottom-3 text-gray-600 text-xs">kcal</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Diet Type</label>
              <select value={form.dietType} onChange={e => set('dietType', e.target.value)} className="input-field">
                <option value="">Select diet</option>
                {['Balanced', 'Vegetarian', 'Vegan', 'Keto', 'Paleo', 'High Protein'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Allergies</label>
              <input value={form.allergies} onChange={e => set('allergies', e.target.value)} placeholder="nuts, dairy..." className="input-field" />
            </div>
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary mt-6 w-full disabled:opacity-50">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* App Info */}
      <div className="card">
        <h4 className="font-semibold text-white mb-3 flex items-center gap-2"><Shield className="w-4 h-4 text-accent-cyan" /> About FitMind</h4>
        <div className="space-y-2 text-sm text-gray-400">
          <p>Version 1.0.0 • Built with React + Firebase + Gemini AI</p>
          <p>Your data is securely stored in Google Firebase Firestore.</p>
          <p>AI features powered by Google Gemini 1.5 Flash.</p>
        </div>
      </div>
    </div>
  )
}
