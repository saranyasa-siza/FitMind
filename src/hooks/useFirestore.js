import { useState, useEffect } from 'react'
import { collection, addDoc, getDocs, query, where, orderBy, limit, serverTimestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'

export function useWorkouts() {
  const { user } = useAuth()
  const [workouts, setWorkouts] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchWorkouts = async () => {
    if (!user) return
    try {
      const q = query(collection(db, 'workouts'), where('uid', '==', user.uid), orderBy('createdAt', 'desc'), limit(50))
      const snap = await getDocs(q)
      setWorkouts(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch (e) {
      console.error('fetchWorkouts:', e)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchWorkouts() }, [user])

  const addWorkout = async (data) => {
    const doc = await addDoc(collection(db, 'workouts'), { ...data, uid: user.uid, createdAt: serverTimestamp() })
    await fetchWorkouts()
    return doc
  }

  const deleteWorkout = async (id) => {
    await deleteDoc(doc(db, 'workouts', id))
    setWorkouts(prev => prev.filter(w => w.id !== id))
  }

  return { workouts, loading, addWorkout, deleteWorkout, refetch: fetchWorkouts }
}

export function useCalories() {
  const { user } = useAuth()
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchEntries = async () => {
    if (!user) return
    try {
      const q = query(collection(db, 'calories'), where('uid', '==', user.uid), orderBy('createdAt', 'desc'), limit(100))
      const snap = await getDocs(q)
      setEntries(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch (e) {
      console.error('fetchEntries:', e)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchEntries() }, [user])

  const addEntry = async (data) => {
    await addDoc(collection(db, 'calories'), { ...data, uid: user.uid, createdAt: serverTimestamp() })
    await fetchEntries()
  }

  const deleteEntry = async (id) => {
    await deleteDoc(doc(db, 'calories', id))
    setEntries(prev => prev.filter(e => e.id !== id))
  }

  const todayCalories = entries
    .filter(e => new Date(e.date).toDateString() === new Date().toDateString())
    .reduce((sum, e) => sum + (e.calories || 0), 0)

  return { entries, loading, addEntry, deleteEntry, todayCalories }
}
