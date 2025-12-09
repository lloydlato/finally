// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user)
        loadProfile(session.user.id)
      } else {
        setLoading(false)
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        setUser(session.user)
        await loadProfile(session.user.id)
      } else {
        setUser(null)
        setProfile(null)
        setLoading(false)
        navigate('/login')
      }
    })

    return () => subscription.unsubscribe()
  }, [navigate])

  const loadProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select(`
          *,
          roles:role_id (name)
        `)
        .eq('id', userId)
        .single()

      if (error) {
        // If profile doesn't exist, try to create it
        console.log('Profile not found, creating one...')
        return
      }

      setProfile(data)
      setLoading(false)
    } catch (error) {
      console.error('Error loading profile:', error)
      setLoading(false)
    }
  }

  const createUserProfile = async (userId, userData) => {
    try {
      // Determine role ID
      let roleId
      switch(userData.role) {
        case 'admin': roleId = 1; break
        case 'enforcer': roleId = 2; break
        default: roleId = 3 // driver
      }

      const { data, error } = await supabase
        .from('users')
        .insert({
          id: userId,
          email: userData.email,
          full_name: userData.full_name,
          phone_number: userData.phone_number || null,
          license_number: userData.license_number || null,
          role_id: roleId
        })
        .select(`
          *,
          roles:role_id (name)
        `)
        .single()

      if (error) throw error

      setProfile(data)
      return data
    } catch (error) {
      console.error('Error creating profile:', error)
      throw error
    }
  }

  const signUp = async (email, password, userData) => {
    try {
      // 1. Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: userData.full_name,
            phone_number: userData.phone_number,
            license_number: userData.license_number,
            role: userData.role
          }
        }
      })

      if (authError) throw authError

      if (authData.user) {
        // 2. Create user profile in database
        const profile = await createUserProfile(authData.user.id, userData)
        
        // 3. Auto-confirm for development (remove in production)
        if (import.meta.env.DEV) {
          await autoConfirmUser(authData.user.id)
        }

        return { user: authData.user, profile }
      }
    } catch (error) {
      console.error('Signup error:', error)
      throw error
    }
  }

  const autoConfirmUser = async (userId) => {
    try {
      // This requires admin privileges - only for development
      const { error } = await supabase.auth.admin.updateUserById(
        userId,
        { email_confirm: true }
      )
      if (error) console.log('Auto-confirm failed (ok for production):', error.message)
    } catch (error) {
      console.log('Auto-confirm error:', error.message)
    }
  }

  const signIn = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error

      if (data.user) {
        await loadProfile(data.user.id)
        return data.user
      }
    } catch (error) {
      console.error('Sign in error:', error)
      throw error
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    navigate('/login')
  }

  const value = {
    user,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
    createUserProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}