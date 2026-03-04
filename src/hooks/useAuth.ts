import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '../services/supabase'
import { db } from '../services/database'

interface AuthState {
  user: User | null
  loading: boolean
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({ user: null, loading: true })

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setState({ user: session?.user ?? null, loading: false })
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setState({ user: session?.user ?? null, loading: false })
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email: string, password: string): Promise<string | null> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error?.message ?? null
  }

  const signUp = async (email: string, password: string): Promise<string | null> => {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) return error.message
    if (data.user) {
      await db.persons.upsertMany([
        { id: 'person1', name: 'Eu', netMonthlySalary: 0 },
        { id: 'person2', name: 'Namorada', netMonthlySalary: 0 },
      ])
    }
    return null
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return { user: state.user, loading: state.loading, signIn, signUp, signOut }
}
