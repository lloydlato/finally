import React, { useState } from 'react'
import { Ticket, MapPin, Car, User, DollarSign, RefreshCw, Plus, Search, Filter, Camera, X, Send, Mail, Calendar, CreditCard, AlertCircle } from 'lucide-react'

export default function EnforcerDashboard() {
  const [showTicketForm, setShowTicketForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [platePhoto, setPlatePhoto] = useState(null)
  const [scenePhoto, setScenePhoto] = useState(null)
  
  // Form state
  const [formData, setFormData] = useState({
    driverEmail: '',
    driverName: '',
    licenseNumber: '',
    plateNumber: '',
    violationType: '',
    location: '',
    fine: '',
    description: ''
  })

  // Mock data
  const profile = { full_name: 'Officer Juan Dela Cruz', id: '123' }
  const [assigned, setAssigned] = useState([
    {
      id: 1,
      driver: { full_name: 'Pedro Santos', license_number: 'N01-12-345678', email: 'pedro@example.com' },
      plate_number: 'ABC-1234',
      violation_type: 'Speeding',
      location: 'EDSA, Quezon City',
      fine: 1000,
      status: 'Pending',
      date_time: '2024-01-15 10:30 AM'
    }
  ])

  const stats = {
    total: assigned.length,
    pending: assigned.filter(t => t.status === 'Pending').length,
    paid: assigned.filter(t => t.status === 'Paid').length,
    unpaid: assigned.filter(t => t.status === 'Unpaid').length,
    totalFines: assigned.reduce((sum, t) => sum + (t.fine || 0), 0)
  }

  const filteredTickets = assigned.filter(t => {
    const driverName = t.driver?.full_name || ''
    const plate = t.plate_number || ''
    const matchesSearch = driverName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         plate.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterStatus === 'all' || 
                         (t.status || '').toLowerCase() === filterStatus.toLowerCase()
    return matchesSearch && matchesFilter
  })

  const handlePhotoCapture = (e, type) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        if (type === 'plate') {
          setPlatePhoto(reader.result)
        } else {
          setScenePhoto(reader.result)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmitTicket = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!formData.driverEmail || !formData.driverName || !formData.licenseNumber || 
        !formData.plateNumber || !formData.violationType || !formData.location || 
        !formData.fine) {
      alert('Please fill in all required fields')
      return
    }

    if (!platePhoto) {
      alert('Please capture plate number photo')
      return
    }

    // In real app, this would send email and save to database
    const newTicket = {
      id: Date.now(),
      driver: {
        full_name: formData.driverName,
        license_number: formData.licenseNumber,
        email: formData.driverEmail
      },
      plate_number: formData.plateNumber,
      violation_type: formData.violationType,
      location: formData.location,
      fine: parseFloat(formData.fine),
      status: 'Pending',
      date_time: new Date().toLocaleString(),
      plate_photo: platePhoto,
      scene_photo: scenePhoto,
      description: formData.description
    }

    setAssigned(prev => [newTicket, ...prev])
    
    // Reset form
    setFormData({
      driverEmail: '',
      driverName: '',
      licenseNumber: '',
      plateNumber: '',
      violationType: '',
      location: '',
      fine: '',
      description: ''
    })
    setPlatePhoto(null)
    setScenePhoto(null)
    setShowTicketForm(false)
    
    alert(`✅ Violation ticket issued!\n\n📧 Email sent to: ${formData.driverEmail}\n📧 Admin notified`)
  }

  const handleUpdateStatus = (ticketId, newStatus) => {
    setAssigned(prev => 
      prev.map(t => t.id === ticketId ? { ...t, status: newStatus } : t)
    )
    alert(`Status updated to ${newStatus}`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Ticket className="w-8 h-8 text-green-600" />
              <h1 className="text-2xl font-bold text-gray-900">Enforcer Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowTicketForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Plus className="w-4 h-4" /> Issue Ticket
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <RefreshCw className="w-4 h-4" /> Refresh
              </button>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">{profile.full_name}</div>
                <div className="text-xs text-gray-500">Traffic Enforcer</div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Tickets</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Ticket className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending</p>
                <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-lg">
                <Ticket className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Paid</p>
                <p className="text-3xl font-bold text-gray-900">{stats.paid}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Fines</p>
                <p className="text-3xl font-bold text-gray-900">₱{stats.totalFines}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <Car className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search by driver or plate..." 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)} 
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tickets Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold">Issued Tickets ({filteredTickets.length})</h2>
            <p className="text-sm text-gray-600 mt-1">Tickets you have issued</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Driver Info</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Violation</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fine</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                      <Ticket className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                      <p>No tickets found</p>
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map(ticket => (
                    <tr key={ticket.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{ticket.driver?.full_name}</div>
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                              <CreditCard className="w-3 h-3" />
                              {ticket.driver?.license_number}
                            </div>
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {ticket.driver?.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <code className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{ticket.plate_number}</code>
                      </td>
                      <td className="px-6 py-4">{ticket.violation_type}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span className="truncate max-w-xs">{ticket.location}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-gray-900">₱{ticket.fine}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          ticket.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                          ticket.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'
                        }`}>
                          {ticket.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {ticket.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(ticket.id, 'Paid')}
                                className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                              >
                                Mark Paid
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(ticket.id, 'Unpaid')}
                                className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700"
                              >
                                Mark Unpaid
                              </button>
                            </>
                          )}
                          {ticket.status === 'Unpaid' && (
                            <button
                              onClick={() => handleUpdateStatus(ticket.id, 'Paid')}
                              className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Issue Ticket Modal */}
      {showTicketForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Ticket className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Issue Violation Ticket</h2>
                  <p className="text-sm text-gray-600">Fill in all required information</p>
                </div>
              </div>
              <button onClick={() => setShowTicketForm(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Driver Email */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" />
                    Driver Email Address *
                  </label>
                  <input
                    type="email"
                    value={formData.driverEmail}
                    onChange={(e) => setFormData({...formData, driverEmail: e.target.value})}
                    placeholder="driver@example.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Ticket will be sent to this email</p>
                </div>

                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="w-4 h-4 inline mr-1" />
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.driverName}
                    onChange={(e) => setFormData({...formData, driverName: e.target.value})}
                    placeholder="Juan Dela Cruz"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                    required
                  />
                </div>

                {/* License Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <CreditCard className="w-4 h-4 inline mr-1" />
                    License Number *
                  </label>
                  <input
                    type="text"
                    value={formData.licenseNumber}
                    onChange={(e) => setFormData({...formData, licenseNumber: e.target.value})}
                    placeholder="N01-12-345678"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                    required
                  />
                </div>

                {/* Plate Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Car className="w-4 h-4 inline mr-1" />
                    Plate Number *
                  </label>
                  <input
                    type="text"
                    value={formData.plateNumber}
                    onChange={(e) => setFormData({...formData, plateNumber: e.target.value})}
                    placeholder="ABC-1234"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                    required
                  />
                </div>

                {/* Violation Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <AlertCircle className="w-4 h-4 inline mr-1" />
                    Violation Type *
                  </label>
                  <select
                    value={formData.violationType}
                    onChange={(e) => setFormData({...formData, violationType: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                    required
                  >
                    <option value="">Select violation</option>
                    <option value="Speeding">Speeding</option>
                    <option value="No Helmet">No Helmet</option>
                    <option value="Illegal Parking">Illegal Parking</option>
                    <option value="Running Red Light">Running Red Light</option>
                    <option value="No License">No License</option>
                    <option value="Reckless Driving">Reckless Driving</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                {/* Location */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" />
                    Location *
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    placeholder="EDSA corner Quezon Avenue, Quezon City"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                    required
                  />
                </div>

                {/* Fine Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <DollarSign className="w-4 h-4 inline mr-1" />
                    Fine Amount (₱) *
                  </label>
                  <input
                    type="number"
                    value={formData.fine}
                    onChange={(e) => setFormData({...formData, fine: e.target.value})}
                    placeholder="1000"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                    required
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Date & Time
                  </label>
                  <input
                    type="text"
                    value={new Date().toLocaleString()}
                    disabled
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                  />
                </div>

                {/* Plate Photo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Camera className="w-4 h-4 inline mr-1" />
                    Plate Number Photo *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-green-500 transition">
                    {platePhoto ? (
                      <div className="relative">
                        <img src={platePhoto} alt="Plate" className="w-full h-32 object-cover rounded" />
                        <button
                          onClick={() => setPlatePhoto(null)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer">
                        <Camera className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">Click to capture/upload</p>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={(e) => handlePhotoCapture(e, 'plate')}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Scene Photo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Camera className="w-4 h-4 inline mr-1" />
                    Scene Photo (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-green-500 transition">
                    {scenePhoto ? (
                      <div className="relative">
                        <img src={scenePhoto} alt="Scene" className="w-full h-32 object-cover rounded" />
                        <button
                          onClick={() => setScenePhoto(null)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer">
                        <Camera className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">Click to capture/upload</p>
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          onChange={(e) => handlePhotoCapture(e, 'scene')}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Details
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Any additional information..."
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 mt-6 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowTicketForm(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitTicket}
                  className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Issue Ticket & Send Email
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}