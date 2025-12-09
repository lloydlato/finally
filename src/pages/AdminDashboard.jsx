import React, { useState } from 'react'
import { Shield, Users, AlertTriangle, Car, Download, Search, MapPin, Eye, Bell, CheckCircle, XCircle, CreditCard, User, Calendar, Mail, Phone, FileText, TrendingUp, DollarSign } from 'lucide-react'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('violations')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [selectedViolation, setSelectedViolation] = useState(null)
  const [selectedDriver, setSelectedDriver] = useState(null)
  const [selectedEnforcer, setSelectedEnforcer] = useState(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  const profile = { full_name: 'Admin User', email: 'admin@lto.gov.ph' }

  // Mock data
  const [violations, setViolations] = useState([
    {
      id: 1,
      driver: { 
        full_name: 'Pedro Santos', 
        license_number: 'N01-12-345678', 
        email: 'pedro@example.com',
        phone_number: '09123456789',
        created_at: '2024-01-01'
      },
      enforcer: {
        full_name: 'Officer Juan Dela Cruz',
        badge: 'ENF-001',
        email: 'juan.enforcer@lto.gov.ph',
        phone_number: '09111111111'
      },
      plate_number: 'ABC-1234',
      violation_type: 'Speeding',
      location: 'EDSA, Quezon City',
      fine: 1000,
      status: 'Unpaid',
      date_time: '2024-01-15 10:30 AM',
      description: 'Exceeded speed limit by 20km/h',
      plate_photo: 'https://via.placeholder.com/400x200?text=Plate+Photo',
      scene_photo: 'https://via.placeholder.com/400x200?text=Scene+Photo'
    },
    {
      id: 2,
      driver: { 
        full_name: 'Maria Garcia', 
        license_number: 'N01-98-765432', 
        email: 'maria@example.com',
        phone_number: '09198765432',
        created_at: '2024-01-05'
      },
      enforcer: {
        full_name: 'Officer Juan Dela Cruz',
        badge: 'ENF-001',
        email: 'juan.enforcer@lto.gov.ph',
        phone_number: '09111111111'
      },
      plate_number: 'XYZ-5678',
      violation_type: 'No Helmet',
      location: 'Commonwealth Ave, QC',
      fine: 500,
      status: 'Payment Pending',
      date_time: '2024-01-14 14:15 PM',
      payment_method: 'GCash',
      payment_proof: 'https://via.placeholder.com/400x200?text=Payment+Receipt',
      payment_date: '2024-01-15 09:00 AM'
    },
    {
      id: 3,
      driver: { 
        full_name: 'Jose Reyes', 
        license_number: 'N01-55-123456', 
        email: 'jose@example.com',
        phone_number: '09155551234',
        created_at: '2023-12-20'
      },
      enforcer: {
        full_name: 'Officer Maria Cruz',
        badge: 'ENF-002',
        email: 'maria.enforcer@lto.gov.ph',
        phone_number: '09122222222'
      },
      plate_number: 'DEF-9012',
      violation_type: 'Illegal Parking',
      location: 'Makati Avenue',
      fine: 750,
      status: 'Paid',
      date_time: '2024-01-10 16:45 PM',
      payment_method: 'Bank Transfer',
      payment_date: '2024-01-11 10:00 AM'
    }
  ])

  const drivers = [
    { id: 1, full_name: 'Pedro Santos', license_number: 'N01-12-345678', email: 'pedro@example.com', phone_number: '09123456789', violations_count: 2, total_fines: 1500 },
    { id: 2, full_name: 'Maria Garcia', license_number: 'N01-98-765432', email: 'maria@example.com', phone_number: '09198765432', violations_count: 1, total_fines: 500 },
    { id: 3, full_name: 'Jose Reyes', license_number: 'N01-55-123456', email: 'jose@example.com', phone_number: '09155551234', violations_count: 1, total_fines: 750 }
  ]

  const enforcers = [
    { id: 1, full_name: 'Officer Juan Dela Cruz', badge: 'ENF-001', email: 'juan.enforcer@lto.gov.ph', phone_number: '09111111111', tickets_issued: 2 },
    { id: 2, full_name: 'Officer Maria Cruz', badge: 'ENF-002', email: 'maria.enforcer@lto.gov.ph', phone_number: '09122222222', tickets_issued: 1 }
  ]

  const stats = {
    totalViolations: violations.length,
    activeDrivers: drivers.length,
    totalFines: violations.reduce((sum, v) => sum + v.fine, 0),
    activeEnforcers: enforcers.length,
    pendingPayments: violations.filter(v => v.status === 'Payment Pending').length,
    unpaidViolations: violations.filter(v => v.status === 'Unpaid').length
  }

  const filteredViolations = violations.filter(v => {
    const driverName = v.driver?.full_name || ''
    const plate = v.plate_number || ''
    const matchesSearch = driverName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         plate.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterStatus === 'all' || 
                         (v.status || '').toLowerCase().replace(' ', '').includes(filterStatus.toLowerCase())
    return matchesSearch && matchesFilter
  })

  const handleApprovePayment = (violationId) => {
    const updated = violations.map(v => 
      v.id === violationId ? { ...v, status: 'Paid' } : v
    )
    setViolations(updated)
    alert(`✅ Payment approved!\n\n📧 Notifications sent to:\n- Driver\n- Enforcer`)
    setShowPaymentModal(false)
    setSelectedViolation(null)
  }

  const handleRejectPayment = (violationId) => {
    const updated = violations.map(v => 
      v.id === violationId ? { ...v, status: 'Unpaid', payment_proof: null } : v
    )
    setViolations(updated)
    alert(`❌ Payment rejected!\n\n📧 Driver has been notified to resubmit payment.`)
    setShowPaymentModal(false)
    setSelectedViolation(null)
  }

  const handleExportReport = () => {
    const data = {
      violations: filteredViolations,
      drivers: drivers,
      enforcers: enforcers,
      stats: stats,
      generated_at: new Date().toISOString()
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lto-report-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    alert('Report exported successfully!')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Shield className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">LTO Admin Dashboard</h1>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Bell className="w-6 h-6" />
              {stats.pendingPayments > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {stats.pendingPayments}
                </span>
              )}
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">{profile.full_name}</div>
                <div className="text-xs text-gray-500">Administrator</div>
              </div>
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                A
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.totalViolations}</p>
            <p className="text-xs text-gray-600">Total Violations</p>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.activeDrivers}</p>
            <p className="text-xs text-gray-600">Active Drivers</p>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between mb-2">
              <Car className="w-8 h-8 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">₱{stats.totalFines}</p>
            <p className="text-xs text-gray-600">Total Fines</p>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between mb-2">
              <Shield className="w-8 h-8 text-purple-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.activeEnforcers}</p>
            <p className="text-xs text-gray-600">Enforcers</p>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between mb-2">
              <CreditCard className="w-8 h-8 text-yellow-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.pendingPayments}</p>
            <p className="text-xs text-gray-600">Pending Payments</p>
          </div>

          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between mb-2">
              <XCircle className="w-8 h-8 text-orange-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.unpaidViolations}</p>
            <p className="text-xs text-gray-600">Unpaid Violations</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('violations')}
                className={`px-6 py-3 font-medium ${
                  activeTab === 'violations'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Violations ({violations.length})
              </button>
              <button
                onClick={() => setActiveTab('drivers')}
                className={`px-6 py-3 font-medium ${
                  activeTab === 'drivers'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Drivers ({drivers.length})
              </button>
              <button
                onClick={() => setActiveTab('enforcers')}
                className={`px-6 py-3 font-medium ${
                  activeTab === 'enforcers'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Enforcers ({enforcers.length})
              </button>
            </div>
          </div>

          {/* Violations Tab */}
          {activeTab === 'violations' && (
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">All Violation Tickets</h2>
                <button 
                  onClick={handleExportReport}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Download className="w-4 h-4" /> Export Report
                </button>
              </div>

              <div className="flex gap-4 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search by name or plate..." 
                    value={searchQuery} 
                    onChange={(e) => setSearchQuery(e.target.value)} 
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                <select 
                  value={filterStatus} 
                  onChange={(e) => setFilterStatus(e.target.value)} 
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="paymentpending">Payment Pending</option>
                  <option value="paid">Paid</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Driver Info</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plate</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Violation</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Enforcer</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fine</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredViolations.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                          No violations found
                        </td>
                      </tr>
                    ) : (
                      filteredViolations.map(v => (
                        <tr key={v.id} className="hover:bg-gray-50">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <User className="w-8 h-8 text-gray-400" />
                              <div>
                                <div className="font-medium text-gray-900">{v.driver?.full_name}</div>
                                <div className="text-xs text-gray-500">{v.driver?.license_number}</div>
                                <div className="text-xs text-gray-500">{v.driver?.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <code className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{v.plate_number}</code>
                          </td>
                          <td className="px-4 py-4">
                            <div className="font-medium">{v.violation_type}</div>
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {v.location}
                            </div>
                            <div className="text-xs text-gray-500">{v.date_time}</div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="text-sm font-medium">{v.enforcer?.full_name}</div>
                            <div className="text-xs text-gray-500">{v.enforcer?.badge}</div>
                          </td>
                          <td className="px-4 py-4">
                            <span className="font-bold text-lg text-gray-900">₱{v.fine}</span>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                              v.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                              v.status === 'Payment Pending' ? 'bg-yellow-100 text-yellow-800' : 
                              'bg-red-100 text-red-800'
                            }`}>
                              {v.status}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => setSelectedViolation(v)}
                                className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {v.status === 'Payment Pending' && (
                                <button
                                  onClick={() => {
                                    setSelectedViolation(v)
                                    setShowPaymentModal(true)
                                  }}
                                  className="px-3 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
                                >
                                  Review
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
          )}

          {/* Drivers Tab */}
          {activeTab === 'drivers' && (
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Registered Drivers</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Driver Info</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">License</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Violations</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Fines</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {drivers.map(d => (
                      <tr key={d.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-blue-600" />
                            </div>
                            <div className="font-medium text-gray-900">{d.full_name}</div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <code className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{d.license_number}</code>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm text-gray-600 flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            {d.email}
                          </div>
                          <div className="text-sm text-gray-600 flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {d.phone_number}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-semibold">{d.violations_count}</span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-bold text-gray-900">₱{d.total_fines}</span>
                        </td>
                        <td className="px-4 py-4">
                          <button
                            onClick={() => setSelectedDriver(d)}
                            className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Enforcers Tab */}
          {activeTab === 'enforcers' && (
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">Traffic Enforcers</h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Enforcer Info</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Badge Number</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tickets Issued</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {enforcers.map(e => (
                      <tr key={e.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <Shield className="w-5 h-5 text-green-600" />
                            </div>
                            <div className="font-medium text-gray-900">{e.full_name}</div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <code className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{e.badge}</code>
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-sm text-gray-600 flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            {e.email}
                          </div>
                          <div className="text-sm text-gray-600 flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {e.phone_number}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-semibold">{e.tickets_issued}</span>
                        </td>
                        <td className="px-4 py-4">
                          <button
                            onClick={() => setSelectedEnforcer(e)}
                            className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Payment Review Modal */}
      {showPaymentModal && selectedViolation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
              <h2 className="text-2xl font-bold text-gray-900">Review Payment</h2>
              <p className="text-sm text-gray-600">Ticket #{selectedViolation.id}</p>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Violation Details</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><span className="font-medium">Driver:</span> {selectedViolation.driver?.full_name}</div>
                  <div><span className="font-medium">Amount:</span> ₱{selectedViolation.fine}</div>
                  <div><span className="font-medium">Violation:</span> {selectedViolation.violation_type}</div>
                  <div><span className="font-medium">Method:</span> {selectedViolation.payment_method}</div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Proof of Payment</h3>
                <img src={selectedViolation.payment_proof} alt="Payment Proof" className="w-full rounded-lg border" />
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => handleApprovePayment(selectedViolation.id)}
                  className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Approve Payment
                </button>
                <button
                  onClick={() => handleRejectPayment(selectedViolation.id)}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold flex items-center justify-center gap-2"
                >
                  <XCircle className="w-5 h-5" />
                  Reject Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}