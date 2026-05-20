import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u)
      if (u) {
        const snap = await getDoc(doc(db, 'users', u.uid))
        setProfile(snap.exists() ? snap.data() : null)
      } else {
        setProfile(null)
      }
      setLoading(false)
    })
  }, [])

  const signInWithGoogle = () => signInWithPopup(auth, googleProvider)
  const signUpEmail = async (email, password, name) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName: name })
    return cred
  }
  const signInEmail = (email, password) => signInWithEmailAndPassword(auth, email, password)
  const logout = () => signOut(auth)

  const saveProfile = async (data) => {
    if (!user) return
    const profileData = { ...data, uid: user.uid, email: user.email, updatedAt: serverTimestamp() }
    await setDoc(doc(db, 'users', user.uid), profileData, { merge: true })
    // Don't spread serverTimestamp into state — store without it
    setProfile(prev => ({ ...prev, ...data, uid: user.uid, email: user.email }))
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signInWithGoogle, signUpEmail, signInEmail, logout, saveProfile }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
