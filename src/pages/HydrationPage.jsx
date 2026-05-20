import { useState, useEffect } from 'react'
import { Droplets, Plus, Minus, Bell, Target, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'

const today = new Date().toDateString()
const getStored = () => JSON.parse(localStorage.getItem('hydration') || '{}')
const saveStored = (data) => localStorage.setItem('hydration', JSON.stringify(data))

const cupSizes = [
  { label: 'Small', ml: 150, icon: '🥤' },
  { label: 'Medium', ml: 250, icon: '🧃' },
  { label: 'Large', ml: 500, icon: '🍶' },
  { label: 'Bottle', ml: 750, icon: '💧' },
]

export default function HydrationPage() {
  const [data, setData] = useState(() => {
    const stored = getStored()
    return stored[today] || { total: 0, log: [] }
  })
  const [target, setTarget] = useState(() => +localStorage.getItem('water_target') || 2500)
  const [reminders, setReminders] = useState(false)

  useEffect(() => {
    const stored = getStored()
    stored[today] = data
    saveStored(stored)
    localStorage.setItem('water_today', data.total)
  }, [data])

  const add = (ml) => {
    setData(p => ({
      total: p.total + ml,
      log: [...p.log, { ml, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]
    }))
    toast.success(`+${ml}ml added! 💧`, { icon: '💧' })
  }

  const undo = () => {
    if (!data.log.length) return
    const last = data.log[data.log.length - 1]
    setData(p => ({ total: Math.max(0, p.total - last.ml), log: p.log.slice(0, -1) }))
  }

  const pct = Math.min((data.total / target) * 100, 100)
  const cups = Math.floor(data.total / 250)
  const remaining = Math.max(0, target - data.total)

  const history = (() => {
    const stored = getStored()
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i))
      const key = d.toDateString()
      return { day: d.toLocaleDateString('en', { weekday: 'short' }), total: stored[key]?.total || 0 }
    })
  })()

  const toggleReminders = () => {
    if (!reminders && 'Notification' in window) {
      Notification.requestPermission().then(p => {
        if (p === 'granted') {
          setReminders(true)
          toast.success('Hydration reminders enabled!')
        }
      })
    } else {
      setReminders(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Droplets className="w-7 h-7 text-accent-cyan" /> Hydration Tracker
          </h1>
          <p className="section-sub">Stay hydrated for peak performance</p>
        </div>
        <button onClick={toggleReminders} className={`btn-ghost flex items-center gap-2 text-sm ${reminders ? 'border-accent-cyan/30 text-accent-cyan' : ''}`}>
          <Bell className="w-4 h-4" /> {reminders ? 'Reminders On' : 'Set Reminders'}
        </button>
      </div>

      {/* Main Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-1 flex flex-col items-center">
          {/* Water Bottle Visual */}
          <div className="relative w-32 h-48 mb-6">
            <div className="absolute inset-0 rounded-3xl border-2 border-accent-cyan/30 overflow-hidden">
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-accent-cyan to-blue-400 transition-all duration-700 rounded-b-3xl"
                style={{ height: `${pct}%`, opacity: 0.7 }} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-white">{(data.total / 1000).toFixed(2)}</span>
                <span className="text-accent-cyan text-sm font-medium">liters</span>
              </div>
            </div>
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-12 h-4 bg-dark-700 border-2 border-accent-cyan/30 rounded-t-xl" />
          </div>

          <p className="text-gray-400 text-sm mb-1">Daily Target</p>
          <div className="flex items-center gap-2 mb-4">
            <button onClick={() => setTarget(t => Math.max(1000, t - 250))} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 hover:text-white">
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-white font-bold">{(target / 1000).toFixed(1)}L</span>
            <button onClick={() => setTarget(t => t + 250)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 hover:text-white">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className={`badge text-sm px-4 py-2 ${pct >= 100 ? 'bg-primary-500/20 text-primary-400' : 'bg-accent-cyan/10 text-accent-cyan'}`}>
            {pct >= 100 ? '🎉 Goal Reached!' : `${remaining}ml remaining`}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {/* Quick Add */}
          <div className="card">
            <h3 className="font-semibold text-white mb-3">Quick Add</h3>
            <div className="grid grid-cols-4 gap-3 mb-3">
              {cupSizes.map(c => (
                <button key={c.label} onClick={() => add(c.ml)}
                  className="glass rounded-xl p-4 flex flex-col items-center gap-2 hover:border-accent-cyan/30 hover:bg-accent-cyan/5 transition-all group">
                  <span className="text-2xl">{c.icon}</span>
                  <span className="text-xs font-medium text-gray-300 group-hover:text-white">{c.label}</span>
                  <span className="text-xs text-gray-500">{c.ml}ml</span>
                </button>
              ))}
            </div>
            <button onClick={undo} disabled={!data.log.length} className="btn-ghost text-sm w-full disabled:opacity-30">
              ↩ Undo Last Entry
            </button>
          </div>

          {/* Today's Log */}
          <div className="card">
            <h3 className="font-semibold text-white mb-3">Today's Log</h3>
            {data.log.length === 0 ? (
              <p className="text-gray-500 text-sm">No entries yet. Start drinking! 💧</p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {[...data.log].reverse().map((entry, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Droplets className="w-4 h-4 text-accent-cyan" />
                      <span className="text-gray-300">+{entry.ml}ml</span>
                    </div>
                    <span className="text-gray-500">{entry.time}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Weekly History */}
      <div className="card">
        <h3 className="font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-accent-cyan" /> Weekly History
        </h3>
        <div className="flex items-end gap-3 h-32">
          {history.map((d, i) => {
            const h = Math.max(8, (d.total / target) * 100)
            const isToday = i === 6
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs text-gray-500">{(d.total / 1000).toFixed(1)}L</span>
                <div className="w-full rounded-t-lg transition-all duration-500 relative overflow-hidden"
                  style={{ height: `${h}%`, background: isToday ? 'linear-gradient(to top, #06b6d4, #0891b2)' : 'rgba(255,255,255,0.1)' }}>
                  {d.total >= target && <div className="absolute inset-0 bg-primary-500/30" />}
                </div>
                <span className={`text-xs font-medium ${isToday ? 'text-accent-cyan' : 'text-gray-500'}`}>{d.day}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          { icon: '🌅', title: 'Morning Boost', tip: 'Drink 500ml of water right after waking up to kickstart metabolism.' },
          { icon: '🏋️', title: 'Pre-Workout', tip: 'Hydrate 30 min before exercise. Drink 200ml every 20 min during.' },
          { icon: '🌙', title: 'Evening Wind-Down', tip: 'Avoid large amounts 2 hours before bed to prevent sleep disruption.' },
        ].map(t => (
          <div key={t.title} className="card hover:border-accent-cyan/20 transition-all">
            <span className="text-2xl mb-2 block">{t.icon}</span>
            <h4 className="font-semibold text-white mb-1">{t.title}</h4>
            <p className="text-gray-400 text-sm">{t.tip}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
