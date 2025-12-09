// src/components/AddViolationModal.jsx
import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { X, Search } from 'lucide-react'
import toast from 'react-hot-toast'

const VIOLATION_TYPES = [
  'Speeding',
  'Running Red Light',
  'Illegal Parking',
  'No Seatbelt',
  'Drunk Driving',
  'Reckless Driving',
  'No License',
  'No Registration',
  'Overloading',
  'Illegal Overtaking',
  'Beating the Red Light',
  'Disregarding Traffic Signs'
]

const VIOLATION_FINES = {
  'Speeding': 1500,
  'Running Red Light': 3000,
  'Illegal Parking': 1000,
  'No Seatbelt': 1000,
  'Drunk Driving': 5000,
  'Reckless Driving': 2500,
  'No License': 3000,
  'No Registration': 2000,
  'Overloading': 1500,
  'Illegal Overtaking': 1500,
  'Beating the Red Light': 2000,
  'Disregarding Traffic Signs': 1500
}

export default function AddViolationModal({ isOpen, onClose, onSuccess, enforcerId }) {
  const [form, setForm] = useState({
    driver_id: '',
    plate_number: '',
    violation_type: '',
    location: '',
    fine: 0,
    description: ''
  })
  
  const [drivers, setDrivers] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [showDriverList, setShowDriverList] = useState(false)

  useEffect(() => {
    if (isOpen) {
      loadDrivers()
    }
  }, [isOpen])

  const loadDrivers = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, full_name, license_number, email')
        .eq('roles.name', 'Driver')
        .limit(20)

      if (error) throw error
      setDrivers(data || [])
    } catch (err) {
      console.error('Error loading drivers:', err)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => {
      const newForm = { ...prev, [name]: value }
      
      // Auto-set fine based on violation type
      if (name === 'violation_type' && value in VIOLATION_FINES) {
        newForm.fine = VIOLATION_FINES[value]
      }
      
      return newForm
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!form.driver_id || !form.plate_number || !form.violation_type || !form.location) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase
        .from('violations')
        .insert({
          driver_id: form.driver_id,
          enforcer_id: enforcerId,
          plate_number: form.plate_number.toUpperCase(),
          violation_type: form.violation_type,
          location: form.location,
          fine: form.fine,
          description: form.description,
          status: 'Pending',
          date_time: new Date().toISOString()
        })

      if (error) throw error

      toast.success('Violation added successfully!')
      onSuccess()
      resetForm()
    } catch (err) {
      console.error('Error adding violation:', err)
      toast.error('Failed to add violation')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setForm({
      driver_id: '',
      plate_number: '',
      violation_type: '',
      location: '',
      fine: 0,
      description: ''
    })
    setSearchQuery('')
  }

  const filteredDrivers = drivers.filter(driver =>
    driver.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    driver.license_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    driver.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const selectedDriver = drivers.find(d => d.id === form.driver_id)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Add New Violation</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Driver Selection */}
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Driver *
              </label>
              
              {selectedDriver ? (
                <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                  <div>
                    <div className="font-medium">{selectedDriver.full_name}</div>
                    <div className="text-sm text-gray-600">
                      License: {selectedDriver.license_number || 'N/A'} • Email: {selectedDriver.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setForm(prev => ({ ...prev, driver_id: '' }))
                      setSearchQuery('')
                    }}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search driver by name, license, or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setShowDriverList(true)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  
                  {showDriverList && searchQuery && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredDrivers.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          No drivers found
                        </div>
                      ) : (
                        filteredDrivers.map(driver => (
                          <button
                            key={driver.id}
                            type="button"
                            onClick={() => {
                              setForm(prev => ({ ...prev, driver_id: driver.id }))
                              setSearchQuery(driver.full_name)
                              setShowDriverList(false)
                            }}
                            className="w-full text-left p-3 hover:bg-gray-100 border-b last:border-b-0 transition-colors"
                          >
                            <div className="font-medium">{driver.full_name}</div>
                            <div className="text-sm text-gray-600">
                              {driver.license_number ? `License: ${driver.license_number}` : 'No license'} • {driver.email}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Plate Number */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Plate Number *
              </label>
              <input
                name="plate_number"
                type="text"
                placeholder="ABC-123"
                value={form.plate_number}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase"
                required
              />
            </div>

            {/* Violation Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Violation Type *
              </label>
              <select
                name="violation_type"
                value={form.violation_type}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                required
              >
                <option value="">Select violation type</option>
                {VIOLATION_TYPES.map(type => (
                  <option key={type} value={type}>
                    {type} (₱{VIOLATION_FINES[type].toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Location *
              </label>
              <input
                name="location"
                type="text"
                placeholder="Enter violation location"
                value={form.location}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Fine Amount */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Fine Amount (₱)
              </label>
              <input
                name="fine"
                type="number"
                min="0"
                step="100"
                value={form.fine}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description (Optional)
              </label>
              <textarea
                name="description"
                placeholder="Additional details about the violation..."
                value={form.description}
                onChange={handleChange}
                rows="3"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-3 pt-6 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Adding...' : 'Add Violation'}
              </button>
            </div>
          </form>
        </div>
      </div>
      
      {/* Backdrop click to close */}
      {showDriverList && (
        <div 
          className="fixed inset-0 z-40"
          onClick={() => setShowDriverList(false)}
        />
      )}
    </div>
  )
}