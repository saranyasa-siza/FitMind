import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { ChevronRight, ChevronLeft, Target, Dumbbell, User, Apple } from 'lucide-react'

const goals = ['Lose Weight', 'Build Muscle', 'Improve Endurance', 'Stay Healthy', 'Increase Flexibility', 'Athletic Performance']
const levels = ['Beginner', 'Intermediate', 'Advanced', 'Athlete']
const dietTypes = ['Balanced', 'Vegetarian', 'Vegan', 'Keto', 'Paleo', 'High Protein']
const daysOptions = [2, 3, 4, 5, 6]

const steps = [
  { title: 'Personal Info', subtitle: 'Tell us about yourself', icon: User },
  { title: 'Fitness Goals', subtitle: 'What do you want to achieve?', icon: Target },
  { title: 'Workout Preferences', subtitle: 'How do you like to train?', icon: Dumbbell },
  { title: 'Diet Preferences', subtitle: 'Your nutrition style', icon: Apple },
]

export default function OnboardingPage() {
  const [step, setStep] = useState(0)
  const [data, setData] = useState({ age: '', weight: '', height: '', gender: 'Male', goal: '', fitnessLevel: '', daysPerWeek: 4, dietType: '', allergies: '', targetCalories: '' })
  const { saveProfile } = useAuth()
  const navigate = useNavigate()

  const set = (k, v) => setData(p => ({ ...p, [k]: v }))

  const handleFinish = async () => {
    try {
      await saveProfile({ ...data, onboarded: true })
      toast.success('Profile saved! Welcome to FitMind 🎉')
      navigate('/dashboard')
    } catch { toast.error('Failed to save profile') }
  }

  const SelectGrid = ({ options, value, onChange, cols = 3 }) => (
    <div className={`grid grid-cols-${cols} gap-3`}>
      {options.map(o => (
        <button key={o} onClick={() => onChange(o)}
          className={`py-3 px-4 rounded-xl text-sm font-medium border transition-all duration-200 ${value === o ? 'bg-primary-500/20 border-primary-500 text-primary-400' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20 hover:text-white'}`}>
          {o}
        </button>
      ))}
    </div>
  )

  const renderStep = () => {
    switch (step) {
      case 0: return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {['Male', 'Female'].map(g => (
              <button key={g} onClick={() => set('gender', g)}
                className={`py-4 rounded-xl font-medium border transition-all ${data.gender === g ? 'bg-primary-500/20 border-primary-500 text-primary-400' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'}`}>
                {g === 'Male' ? '♂' : '♀'} {g}
              </button>
            ))}
          </div>
          {[['Age', 'age', 'years', 'number'], ['Weight', 'weight', 'kg', 'number'], ['Height', 'height', 'cm', 'number']].map(([label, key, unit, type]) => (
            <div key={key} className="relative">
              <input type={type} value={data[key]} onChange={e => set(key, e.target.value)} placeholder={label} className="input-field pr-16" />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">{unit}</span>
            </div>
          ))}
        </div>
      )
      case 1: return (
        <div className="space-y-4">
          <p className="text-gray-400 text-sm">Select your primary fitness goal</p>
          <SelectGrid options={goals} value={data.goal} onChange={v => set('goal', v)} cols={2} />
        </div>
      )
      case 2: return (
        <div className="space-y-6">
          <div>
            <p className="text-gray-400 text-sm mb-3">Fitness Level</p>
            <SelectGrid options={levels} value={data.fitnessLevel} onChange={v => set('fitnessLevel', v)} cols={2} />
          </div>
          <div>
            <p className="text-gray-400 text-sm mb-3">Days per week: <span className="text-primary-400 font-bold">{data.daysPerWeek}</span></p>
            <input type="range" min={2} max={6} value={data.daysPerWeek} onChange={e => set('daysPerWeek', +e.target.value)}
              className="w-full accent-primary-500" />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              {daysOptions.map(d => <span key={d}>{d}</span>)}
            </div>
          </div>
        </div>
      )
      case 3: return (
        <div className="space-y-4">
          <div>
            <p className="text-gray-400 text-sm mb-3">Diet Type</p>
            <SelectGrid options={dietTypes} value={data.dietType} onChange={v => set('dietType', v)} cols={2} />
          </div>
          <input value={data.allergies} onChange={e => set('allergies', e.target.value)} placeholder="Food allergies (optional)" className="input-field" />
          <div className="relative">
            <input type="number" value={data.targetCalories} onChange={e => set('targetCalories', e.target.value)} placeholder="Daily calorie target" className="input-field pr-20" />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">kcal</span>
          </div>
        </div>
      )
    }
  }

  const canNext = () => {
    if (step === 0) return data.age && data.weight && data.height
    if (step === 1) return data.goal
    if (step === 2) return data.fitnessLevel
    return data.dietType
  }

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i <= step ? 'bg-primary-500 text-white' : 'bg-white/10 text-gray-500'}`}>
                {i < step ? '✓' : i + 1}
              </div>
              {i < steps.length - 1 && <div className={`flex-1 h-0.5 transition-all ${i < step ? 'bg-primary-500' : 'bg-white/10'}`} />}
            </div>
          ))}
        </div>

        <div className="card animate-slide-up">
          {(() => { const S = steps[step]; return (
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
                <S.icon className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{S.title}</h2>
                <p className="text-gray-400 text-sm">{S.subtitle}</p>
              </div>
            </div>
          )})()}

          {renderStep()}

          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <button onClick={() => setStep(s => s - 1)} className="btn-ghost flex items-center gap-2">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            )}
            <button onClick={step < 3 ? () => setStep(s => s + 1) : handleFinish}
              disabled={!canNext()}
              className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
              {step < 3 ? <><span>Continue</span><ChevronRight className="w-4 h-4" /></> : <span>Start My Journey 🚀</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
