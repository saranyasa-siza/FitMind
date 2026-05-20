import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { getChatResponse } from '../utils/gemini'
import { MessageCircle, Send, Bot, User, Mic, MicOff, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

const suggestions = [
  'What should I eat before a workout?',
  'How do I build muscle faster?',
  'Best exercises for weight loss?',
  'How much protein do I need daily?',
  'How to improve my running endurance?',
  'What is progressive overload?',
]

export default function AIChatPage() {
  const { profile, user } = useAuth()
  const [messages, setMessages] = useState([
    { role: 'ai', text: `Hey ${user?.displayName?.split(' ')[0] || 'there'}! 👋 I'm your FitMind AI Coach. I'm here to help with workouts, nutrition, and all things fitness. What's on your mind?` }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const bottomRef = useRef(null)
  const recognitionRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages(p => [...p, { role: 'user', text: msg }])
    setLoading(true)
    try {
      const reply = await getChatResponse(msg, profile)
      setMessages(p => [...p, { role: 'ai', text: reply }])
    } catch (e) {
      console.error(e)
      setMessages(p => [...p, { role: 'ai', text: 'Sorry, I had trouble responding. Please try again.' }])
    } finally { setLoading(false) }
  }

  const toggleVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      return toast.error('Voice not supported in this browser')
    }
    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      return
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new SR()
    rec.continuous = false
    rec.interimResults = false
    rec.onresult = (e) => { setInput(e.results[0][0].transcript); setListening(false) }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recognitionRef.current = rec
    rec.start()
    setListening(true)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4">
        <h1 className="section-title flex items-center gap-2">
          <MessageCircle className="w-7 h-7 text-accent-purple" /> AI Fitness Coach
        </h1>
        <p className="section-sub">Powered by Google Gemini — Ask anything about fitness & nutrition</p>
      </div>

      <div className="flex gap-6 flex-1 min-h-0">
        {/* Chat */}
        <div className="flex-1 flex flex-col card p-0 overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-white/5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center animate-glow">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold text-white">FitMind AI Coach</p>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
                <span className="text-xs text-gray-400">Online • Powered by Gemini</span>
              </div>
            </div>
            <span className="badge bg-accent-purple/20 text-accent-purple ml-auto flex items-center gap-1">
              <Zap className="w-3 h-3" /> AI
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${m.role === 'ai' ? 'bg-accent-purple/20' : 'bg-primary-500/20'}`}>
                  {m.role === 'ai' ? <Bot className="w-4 h-4 text-accent-purple" /> : <User className="w-4 h-4 text-primary-400" />}
                </div>
                <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${m.role === 'ai' ? 'bg-white/5 text-gray-200 rounded-tl-sm' : 'bg-primary-500/20 text-white rounded-tr-sm border border-primary-500/20'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-accent-purple/20 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-accent-purple" />
                </div>
                <div className="bg-white/5 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-white/5">
            <div className="flex gap-2">
              <button onClick={toggleVoice} className={`p-3 rounded-xl border transition-all ${listening ? 'bg-red-500/20 border-red-500/30 text-red-400' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'}`}>
                {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="Ask your AI coach anything..." className="input-field flex-1" />
              <button onClick={() => send()} disabled={!input.trim() || loading}
                className="btn-primary px-4 disabled:opacity-40">
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Suggestions */}
        <div className="w-64 space-y-4">
          <div className="card">
            <h3 className="font-semibold text-white mb-3 text-sm">Quick Questions</h3>
            <div className="space-y-2">
              {suggestions.map(s => (
                <button key={s} onClick={() => send(s)}
                  className="w-full text-left text-xs text-gray-400 hover:text-white p-2.5 rounded-lg bg-white/5 hover:bg-white/10 transition-all">
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="card border-accent-purple/20">
            <h3 className="font-semibold text-white mb-2 text-sm flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-400" /> Your Profile
            </h3>
            <div className="space-y-1.5 text-xs text-gray-400">
              {profile?.goal && <p>🎯 Goal: {profile.goal}</p>}
              {profile?.fitnessLevel && <p>💪 Level: {profile.fitnessLevel}</p>}
              {profile?.dietType && <p>🥗 Diet: {profile.dietType}</p>}
              {profile?.daysPerWeek && <p>📅 {profile.daysPerWeek} days/week</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
