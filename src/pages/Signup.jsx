import React, { useState } from 'react'
import { User, Mail, Lock, Eye, EyeOff, Car, Shield, AlertCircle, CheckCircle } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'  // ✅ Import Supabase client correctly

export default function Signup() {
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone_number: '',
    license_number: '',
    role: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const validateStep1 = () => {
    if (!formData.full_name.trim()) return setError('Full name is required') && false
    if (!formData.email.trim()) return setError('Email is required') && false
    if (!/\S+@\S+\.\S+/.test(formData.email)) return setError('Please enter a valid email') && false
    if (!formData.password) return setError('Password is required') && false
    if (formData.password.length < 6) return setError('Password must be at least 6 characters') && false
    if (formData.password !== formData.confirmPassword) return setError('Passwords do not match') && false
    return true
  }

  const handleStep1 = (e) => {
    e.preventDefault()
    if (validateStep1()) {
      setStep(2)
      setError('')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!formData.role) {
      setError('Please select a role')
      return
    }
    if (formData.role === 'Driver' && !formData.license_number.trim()) {
      setError('Drivers must provide a license number')
      return
    }

    setIsLoading(true)
    try {
      // 1️⃣ Create Auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        options: {
          data: {
            full_name: formData.full_name.trim(),
            phone_number: formData.phone_number.trim(),
            role: formData.role,
            license_number: formData.role === 'Driver' ? formData.license_number.trim() : null
          }
        }
      })

      if (authError) throw authError
      if (!authData.user) throw new Error('Account creation failed. Please try again.')

      // 2️⃣ Get role_id from roles table
      const { data: roleData, error: roleError } = await supabase
        .from('roles')
        .select('id')
        .eq('name', formData.role)
        .single()

      if (roleError || !roleData?.id) throw new Error('Invalid role selected')

      const roleId = roleData.id

      // 3️⃣ Create user profile in users table
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          full_name: formData.full_name.trim(),
          email: formData.email.trim().toLowerCase(),
          phone_number: formData.phone_number.trim() || null,
          license_number: formData.role === 'Driver' ? formData.license_number.trim() : null,
          role_id: roleId
        })

      if (profileError) throw profileError

      setSuccess(true)
      setError('')
      setTimeout(() => window.location.href = '/login', 3000)

    } catch (err) {
      console.error('❌ Signup error:', err)
      setError(err.message || 'Signup failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // ✅ Your renderStep1 and renderStep2 can remain the same

  // ... renderStep1 and renderStep2 code here (unchanged)

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="w-16 h-16 text-green-600" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Success!</h2>
          <p className="text-gray-600 mb-6">
            Your account has been created successfully!
          </p>
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800">
              ✅ Account created<br/>
              📧 Verification email sent to {formData.email}<br/>
              🔄 Redirecting to login...
            </p>
          </div>
          <div className="text-sm text-gray-500">
            If not redirected, <a href="/login" className="text-blue-600 hover:underline">click here</a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Header, Error, Form content... */}
          {step === 1 ? renderStep1() : renderStep2()}
        </div>
      </div>
    </div>
  )
}
