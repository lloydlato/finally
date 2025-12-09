import React, { useState } from 'react'
import { Eye, EyeOff, Mail, Lock, AlertCircle, Shield } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import toast from 'react-hot-toast'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      // Validate inputs
      const trimmedEmail = email.trim().toLowerCase()
      const trimmedPassword = password.trim()

      if (!trimmedEmail || !trimmedPassword) {
        throw new Error('Please enter both email and password')
      }

      // 1. Sign in with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password: trimmedPassword
      })

      if (authError) throw authError

      if (authData.user) {
        // 2. Get user profile from 'users' table
        const { data: userProfile, error: profileError } = await supabase
          .from('users')
          .select('*')
          .eq('id', authData.user.id)
          .single()

        if (profileError) {
          console.error('Profile fetch error:', profileError)
          toast.error('Could not load user profile')
        }

        const userRole = userProfile?.role || authData.user.user_metadata?.role || 'Driver'
        
        toast.success(`Welcome back, ${authData.user.user_metadata?.full_name || 'User'}!`)

        // 3. Redirect based on role
        setTimeout(() => {
          switch(userRole) {
            case 'Admin':
              navigate('/admin/dashboard')
              break
            case 'Traffic Enforcer':
              navigate('/enforcer/dashboard')
              break
            case 'Driver':
            default:
              navigate('/driver/dashboard')
              break
          }
        }, 1000)

      }
    } catch (error) {
      console.error('Login error:', error)
      
      // User-friendly error messages
      if (error.message.includes('Invalid login credentials')) {
        setError('Invalid email or password. Please try again.')
      } else if (error.message.includes('Email not confirmed')) {
        setError('Please verify your email address before logging in. Check your inbox.')
      } else if (error.message.includes('rate limit')) {
        setError('Too many attempts. Please try again in a few minutes.')
      } else if (error.message.includes('User not found')) {
        setError('No account found with this email. Please sign up first.')
      } else {
        setError(error.message || 'Login failed. Please try again.')
      }
      
      toast.error('Login failed')
    } finally {
      setIsLoading(false)
    }
  }

  // Demo login for testing
  const handleDemoLogin = async (role) => {
    let demoEmail, demoPassword
    
    switch(role) {
      case 'admin':
        demoEmail = 'admin@demo.com'
        demoPassword = 'demo123'
        break
      case 'enforcer':
        demoEmail = 'enforcer@demo.com'
        demoPassword = 'demo123'
        break
      case 'driver':
      default:
        demoEmail = 'driver@demo.com'
        demoPassword = 'demo123'
        break
    }
    
    setEmail(demoEmail)
    setPassword(demoPassword)
    
    // Auto-submit after 500ms
    setTimeout(() => {
      const e = { preventDefault: () => {} }
      handleLogin(e)
    }, 500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <Shield className="w-12 h-12 text-blue-600" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-800">LTO Portal</h2>
            <p className="text-gray-600 mt-2">Land Transportation Office System</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  minLength={6}
                  className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 transition" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 transition" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  <span>Signing in...</span>
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-center text-sm text-gray-600 mb-4">Try demo accounts:</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                onClick={() => handleDemoLogin('admin')}
                className="px-4 py-2 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg transition font-medium text-sm"
              >
                Admin
              </button>
              <button
                onClick={() => handleDemoLogin('enforcer')}
                className="px-4 py-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition font-medium text-sm"
              >
                Enforcer
              </button>
              <button
                onClick={() => handleDemoLogin('driver')}
                className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition font-medium text-sm"
              >
                Driver
              </button>
            </div>
          </div>

          {/* Sign Up Link */}
          <p className="mt-8 text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <a 
              href="/signup" 
              className="font-medium text-blue-600 hover:text-blue-700 transition"
            >
              Sign up now
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}