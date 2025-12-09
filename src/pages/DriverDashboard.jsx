import React, { useState } from 'react'
import { 
  Car, Ticket, DollarSign, Clock, MapPin, User, 
  RefreshCw, CheckCircle, AlertTriangle, LogOut,
  CreditCard, Smartphone, Building, Upload, X, Send, Mail, Calendar, Eye
} from 'lucide-react'

export default function DriverDashboard() {
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedViolation, setSelectedViolation] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('gcash')
  const [proofOfPayment, setProofOfPayment] = useState(null)
  const [showTicketDetails, setShowTicketDetails] = useState(null)

  // Mock data
  const profile = {
    full_name: 'Pedro Santos',
    email: 'pedro@example.com',
    license_number: 'N01-12-345678',
    phone_number: '09123456789',
    created_at: '2024-01-01'
  }

  const [violations, setViolations] = useState([
    {
      id: 1,
      violation_type: 'Speeding',
      location: 'EDSA, Quezon City',
      date_time: '2024-01-15 10:30 AM',
      plate_number: 'ABC-1234',
      fine: 1000,
      status: 'Unpaid',
      enforcer_name: 'Officer Juan Dela Cruz',
      enforcer_badge: 'ENF-001',
      description: 'Exceeded speed limit by 20km/h',
      plate_photo: 'https://via.placeholder.com/400x200?text=Plate+Photo',
      scene_photo: 'https://via.placeholder.com/400x200?text=Scene+Photo'
    },
    {
      id: 2,
      violation_type: 'No Helmet',
      location: 'Commonwealth Ave, QC',
      date_time: '2024-01-10 14:15 PM',
      plate_number: 'XYZ-5678',
      fine: 500,
      status: 'Paid',
      enforcer_name: 'Officer Maria Cruz',
      enforcer_badge: 'ENF-002',
      payment_proof: 'https://via.placeholder.com/400x200?text=Payment+Receipt'
    }
  ])

  const stats = {
    total: violations.length,
    paid: violations.filter(v => v.status === 'Paid').length,
    unpaid: violations.filter(v => v.status === 'Unpaid').length,
    totalFines: violations.reduce((sum, v) => sum + v.fine, 0),
    pendingFines: violations.filter(v => v.status === 'Unpaid').reduce((sum, v) => sum + v.fine, 0)
  }

  const handlePaymentProofUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProofOfPayment(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmitPayment = async () => {
    if (!proofOfPayment) {
      alert('Please upload proof of payment')
      return
    }

    // In real app: upload to Supabase Storage and update database
    const updatedViolations = violations.map(v => 
      v.id === selectedViolation.id 
        ? { ...v, status: 'Payment Pending', payment_proof: proofOfPayment }
        : v
    )
    
    setViolations(updatedViolations)
    
    // Send email notifications
    alert(`✅ Payment submitted successfully!\n\n📧 Notification sent to:\n- LTO Admin\n- ${selectedViolation.enforcer_name}\n\nPayment Method: ${paymentMethod.toUpperCase()}\nAmount: ₱${selectedViolation.fine}\n\nYour payment is being verified.`)
    
    setShowPaymentModal(false)
    setProofOfPayment(null)
    setSelectedViolation(null)
  }

  const openPaymentModal = (violation) => {
    setSelectedViolation(violation)
    setShowPaymentModal(true)
  }

  const paymentMethods = [
    { id: 'gcash', name: 'GCash', icon: Smartphone, number: '0917-123-4567', qr: 'https://via.placeholder.com/300x300?text=GCash+QR' },
    { id: 'paymaya', name: 'PayMaya', icon: Smartphone, number: '0918-765-4321', qr: 'https://via.placeholder.com/300x300?text=PayMaya+QR' },
    { id: 'bank', name: 'Bank Transfer', icon: Building, account: 'LTO Account: 1234-5678-9012', bank: 'BDO' }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Car className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Driver Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome, {profile.full_name}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                <User className="w-5 h-5" />
                <span>Profile</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg">
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Violations</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Ticket className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Paid Violations</p>
                <p className="text-3xl font-bold text-gray-900">{stats.paid}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Unpaid Violations</p>
                <p className="text-3xl font-bold text-gray-900">{stats.unpaid}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending Fines</p>
                <p className="text-3xl font-bold text-gray-900">₱{stats.pendingFines}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Your Violation Tickets</h2>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <RefreshCw className="w-5 h-5" />
            <span>Refresh</span>
          </button>
        </div>

        {/* Violations List */}
        <div className="space-y-4">
          {violations.length === 0 ? (
            <div className="bg-white rounded-xl shadow text-center py-12">
              <Ticket className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-lg text-gray-600">No violations found</p>
              <p className="text-sm text-gray-400 mt-1">Keep driving safely!</p>
            </div>
          ) : (
            violations.map((violation) => (
              <div key={violation.id} className="bg-white rounded-xl shadow overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    {/* Left Side - Violation Details */}
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-4">
                        <span className={`px-4 py-1.5 text-sm font-semibold rounded-full ${
                          violation.status === 'Paid' ? 'bg-green-100 text-green-800' :
                          violation.status === 'Payment Pending' ? 'bg-blue-100 text-blue-800' :
                          violation.status === 'Unpaid' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {violation.status}
                        </span>
                        <span className="font-bold text-xl text-gray-900">{violation.violation_type}</span>
                      </div>
                      
                      <div className="space-y-3 text-sm">
                        <div className="flex items-start space-x-3">
                          <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <p className="font-medium text-gray-700">Location</p>
                            <p className="text-gray-600">{violation.location}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start space-x-3">
                          <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <p className="font-medium text-gray-700">Date & Time</p>
                            <p className="text-gray-600">{violation.date_time}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start space-x-3">
                          <Car className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <p className="font-medium text-gray-700">Plate Number</p>
                            <code className="text-gray-900 bg-gray-100 px-2 py-1 rounded font-mono">
                              {violation.plate_number}
                            </code>
                          </div>
                        </div>
                        
                        <div className="flex items-start space-x-3">
                          <User className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <p className="font-medium text-gray-700">Issued By</p>
                            <p className="text-gray-600">{violation.enforcer_name}</p>
                            <p className="text-xs text-gray-500">Badge: {violation.enforcer_badge}</p>
                          </div>
                        </div>

                        {violation.description && (
                          <div className="flex items-start space-x-3">
                            <AlertTriangle className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div>
                              <p className="font-medium text-gray-700">Details</p>
                              <p className="text-gray-600">{violation.description}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Right Side - Payment */}
                    <div className="flex flex-col items-end justify-between space-y-4 md:w-64">
                      <div className="text-right">
                        <div className="text-4xl font-bold text-gray-900">₱{violation.fine}</div>
                        <div className="text-sm text-gray-600">Fine Amount</div>
                      </div>
                      
                      <div className="flex flex-col gap-2 w-full">
                        <button
                          onClick={() => setShowTicketDetails(violation)}
                          className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center justify-center gap-2"
                        >
                          <Eye className="w-4 h-4" />
                          View Details
                        </button>
                        
                        {violation.status === 'Unpaid' && (
                          <button
                            onClick={() => openPaymentModal(violation)}
                            className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold flex items-center justify-center gap-2"
                          >
                            <CreditCard className="w-5 h-5" />
                            Pay Online
                          </button>
                        )}
                        
                        {violation.status === 'Payment Pending' && (
                          <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm font-medium text-blue-800">Payment Verification in Progress</p>
                            <p className="text-xs text-blue-600 mt-1">Please wait for confirmation</p>
                          </div>
                        )}
                        
                        {violation.status === 'Paid' && (
                          <div className="text-center p-3 bg-green-50 rounded-lg">
                            <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
                            <p className="text-sm font-medium text-green-800">Payment Confirmed</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Profile Info */}
        <div className="mt-8 bg-white rounded-xl shadow p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">Driver Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Full Name</p>
              <p className="font-medium text-gray-900">{profile.full_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">License Number</p>
              <p className="font-medium text-gray-900">{profile.license_number}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Email</p>
              <p className="font-medium text-gray-900">{profile.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Phone Number</p>
              <p className="font-medium text-gray-900">{profile.phone_number}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Violation History</p>
              <p className="font-medium text-gray-900">{stats.total} tickets</p>
            </div>
          </div>
        </div>
      </main>

      {/* Payment Modal */}
      {showPaymentModal && selectedViolation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <CreditCard className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Pay Violation Ticket</h2>
                  <p className="text-sm text-gray-600">Amount: ₱{selectedViolation.fine}</p>
                </div>
              </div>
              <button onClick={() => setShowPaymentModal(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Violation Summary */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Violation Details</h3>
                <div className="text-sm space-y-1">
                  <p><span className="font-medium">Type:</span> {selectedViolation.violation_type}</p>
                  <p><span className="font-medium">Ticket ID:</span> #{selectedViolation.id}</p>
                  <p><span className="font-medium">Plate:</span> {selectedViolation.plate_number}</p>
                  <p><span className="font-medium">Location:</span> {selectedViolation.location}</p>
                </div>
              </div>

              {/* Payment Method Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-1 gap-3">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`p-4 border-2 rounded-lg text-left transition ${
                        paymentMethod === method.id
                          ? 'border-green-600 bg-green-50'
                          : 'border-gray-300 hover:border-green-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <method.icon className={`w-6 h-6 ${paymentMethod === method.id ? 'text-green-600' : 'text-gray-600'}`} />
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{method.name}</p>
                          <p className="text-sm text-gray-600">
                            {method.number || method.account}
                          </p>
                          {method.bank && <p className="text-xs text-gray-500">{method.bank}</p>}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* QR Code / Account Details */}
              {paymentMethod && (
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Payment Instructions</h3>
                  {paymentMethods.find(m => m.id === paymentMethod)?.qr ? (
                    <div className="text-center">
                      <img 
                        src={paymentMethods.find(m => m.id === paymentMethod).qr} 
                        alt="QR Code" 
                        className="w-64 h-64 mx-auto mb-4 rounded-lg"
                      />
                      <p className="text-sm text-gray-600">Scan this QR code to pay ₱{selectedViolation.fine}</p>
                    </div>
                  ) : (
                    <div className="space-y-2 text-sm">
                      <p className="font-medium text-gray-900">Bank Transfer Details:</p>
                      <p>Account Name: <span className="font-semibold">Land Transportation Office</span></p>
                      <p>Account Number: <span className="font-semibold">1234-5678-9012</span></p>
                      <p>Bank: <span className="font-semibold">BDO</span></p>
                      <p>Amount: <span className="font-semibold text-green-600">₱{selectedViolation.fine}</span></p>
                    </div>
                  )}
                </div>
              )}

              {/* Upload Proof */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <Upload className="w-4 h-4 inline mr-1" />
                  Upload Proof of Payment *
                </label>
                {proofOfPayment ? (
                  <div className="relative">
                    <img src={proofOfPayment} alt="Proof" className="w-full h-48 object-cover rounded-lg" />
                    <button
                      onClick={() => setProofOfPayment(null)}
                      className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-500 cursor-pointer block">
                    <Upload className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">Click to upload screenshot/photo</p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 10MB</p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePaymentProofUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmitPayment}
                disabled={!proofOfPayment}
                className="w-full px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
                Submit Payment for Verification
              </button>

              <p className="text-xs text-gray-500 text-center">
                📧 After submission, LTO Admin and the Enforcer will be notified for verification.
                You'll receive a confirmation email once approved.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Details Modal */}
      {showTicketDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Ticket Details</h2>
              <button onClick={() => setShowTicketDetails(null)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Ticket ID</p>
                  <p className="font-semibold">#{showTicketDetails.id}</p>
                </div>
                <div>
                  <p className="text-gray-600">Status</p>
                  <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                    showTicketDetails.status === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {showTicketDetails.status}
                  </span>
                </div>
                <div>
                  <p className="text-gray-600">Violation Type</p>
                  <p className="font-semibold">{showTicketDetails.violation_type}</p>
                </div>
                <div>
                  <p className="text-gray-600">Fine Amount</p>
                  <p className="font-semibold text-lg">₱{showTicketDetails.fine}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600">Location</p>
                  <p className="font-semibold">{showTicketDetails.location}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600">Date & Time</p>
                  <p className="font-semibold">{showTicketDetails.date_time}</p>
                </div>
              </div>

              {showTicketDetails.plate_photo && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Plate Number Photo</p>
                  <img src={showTicketDetails.plate_photo} alt="Plate" className="w-full rounded-lg" />
                </div>
              )}

              {showTicketDetails.scene_photo && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Scene Photo</p>
                  <img src={showTicketDetails.scene_photo} alt="Scene" className="w-full rounded-lg" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}