import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY)
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

const ask = async (prompt) => {
  const result = await model.generateContent({ contents: [{ role: 'user', parts: [{ text: prompt }] }] })
  return result.response.text()
}

const parseJSON = (raw) => {
  const match = raw.match(/```json\s*([\s\S]*?)\s*```/) || raw.match(/({[\s\S]*}|\[[\s\S]*\])/)
  return JSON.parse(match ? match[1] || match[0] : raw)
}

export const generateWorkoutPlan = async (profile) => {
  const { age, weight, height, goal, fitnessLevel, daysPerWeek, equipment } = profile
  const raw = await ask(`Create a ${daysPerWeek}-day/week workout plan for a ${age}yr old, ${weight}kg, ${height}cm, goal: ${goal}, level: ${fitnessLevel}, equipment: ${equipment || 'basic gym'}.
Respond ONLY with valid JSON, no extra text: { "plan": [{ "day": "Monday", "focus": "...", "exercises": [{ "name": "...", "sets": 3, "reps": "10-12", "rest": "60s", "calories": 50 }] }], "tips": ["..."] }`)
  return parseJSON(raw)
}

export const generateDietPlan = async (profile) => {
  const { age, weight, height, goal, dietType, allergies, calories } = profile
  const raw = await ask(`Create a personalized daily diet plan for: age ${age}, weight ${weight}kg, height ${height}cm, goal: ${goal}, diet: ${dietType || 'balanced'}, allergies: ${allergies || 'none'}, target calories: ${calories || 2000}.
Respond ONLY with valid JSON, no extra text: { "meals": [{ "name": "Breakfast", "time": "8:00 AM", "foods": [{ "item": "...", "portion": "...", "calories": 0, "protein": 0, "carbs": 0, "fat": 0 }], "totalCalories": 0 }], "macros": { "protein": 0, "carbs": 0, "fat": 0 }, "tips": ["..."] }`)
  return parseJSON(raw)
}

export const getMoodWorkout = async (mood, fitnessLevel) => {
  const raw = await ask(`Suggest a quick 20-min workout for someone feeling "${mood}", fitness level: ${fitnessLevel || 'intermediate'}.
Respond ONLY with valid JSON, no extra text: { "title": "...", "duration": "20 min", "exercises": [{ "name": "...", "duration": "...", "benefit": "..." }], "motivation": "..." }`)
  return parseJSON(raw)
}

export const analyzeProgress = async (workoutHistory, goals) => {
  const raw = await ask(`Analyze this fitness progress and give insights: workouts: ${JSON.stringify(workoutHistory?.slice(-7))}, goals: ${JSON.stringify(goals)}.
Respond ONLY with valid JSON, no extra text: { "score": 85, "insights": ["..."], "improvements": ["..."], "nextWeekFocus": "..." }`)
  return parseJSON(raw)
}

export const getChatResponse = async (message, userProfile) => {
  return ask(`You are FitMind AI, a personal fitness trainer. User profile: ${JSON.stringify(userProfile)}.
User asks: "${message}". Give a concise, motivating, expert fitness/health response in 2-3 sentences. Do NOT use markdown or bullet points, just plain text.`)
}
