/* eslint-disable react-refresh/only-export-components --
   Provider e hook de consumo ficam colocados de propósito neste módulo de
   contexto. A regra só afeta o Fast Refresh em desenvolvimento. */
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

const AuthContext = createContext({})

async function fetchRole(userId) {
  if (!userId) return 'aluno'
  try {
    const { data } = await supabase
      .from('profiles')
      .select('user_role')
      .eq('id', userId)
      .maybeSingle()
    return data?.user_role ?? 'aluno'
  } catch {
    return 'aluno'
  }
}

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [session, setSession] = useState(null)
  const [isGuest, setIsGuest] = useState(false)
  // Inicia em false: a UI não bloqueia enquanto a sessão é restaurada em
  // segundo plano por initAuth (Supabase pode demorar/expirar).
  const [loading, setLoading] = useState(false)
  const [role,    setRole]    = useState('aluno')

  useEffect(() => {
    let isMounted = true

    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (isMounted) {
          setSession(session)
          setUser(session?.user ?? null)
          setRole(await fetchRole(session?.user?.id ?? null))
        }
      } catch (error) {
        console.warn('Failed to get session:', error)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (isMounted) {
        setSession(session)
        setUser(session?.user ?? null)
        setRole(await fetchRole(session?.user?.id ?? null))
      }
    })

    initAuth()

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  async function signUp({ email, password, nome_completo }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nome_completo } },
    })
    if (error) throw error
    return data
  }

  async function signIn({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  async function signOut() {
    try {
      await Promise.race([
        supabase.auth.signOut(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 2000))
      ])
    } catch (err) {
      console.warn('Logout no Supabase falhou/timeout, mas continuando:', err.message)
    } finally {
      setUser(null)
      setSession(null)
      setIsGuest(false)
      setRole('aluno')

      localStorage.clear()
      sessionStorage.clear()

      document.cookie.split(';').forEach(c => {
        const eqPos = c.indexOf('=')
        const name = eqPos > -1 ? c.substring(0, eqPos).trim() : c.trim()
        if (name) document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`
      })
    }
  }

  function continueAsGuest() {
    setIsGuest(true)
  }

  return (
    <AuthContext.Provider
      value={{ user, session, isGuest, loading, role, signUp, signIn, signOut, continueAsGuest }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}