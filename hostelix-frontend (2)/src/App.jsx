import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import LandingPage from './pages/public/LandingPage'
import Login from './auth/Login'
import Register from './auth/Register'
import ForgotPassword from './auth/ForgotPassword'
import Dashboard from './pages/owner/Dashboard'
import PgConfiguration from './pages/owner/PgConfiguration'
import RoomsManagement from './pages/owner/RoomsManagement'
import ResidentManagement from './pages/owner/ResidentManagement'
import PaymentManagement from './pages/owner/PaymentManagement'
import ComplaintManagement from './pages/owner/ComplaintManagement'
import ReminderManagement from './pages/owner/ReminderManagement'
import ExpenseManagement from './pages/owner/ExpenseManagement'
import ResidentDashboard from './pages/resident/Dashboard'
import MyPayments from './pages/resident/MyPayments'
import MyComplaints from './pages/resident/MyComplaints'
import PropertyUpdates from './pages/resident/PropertyUpdates'
import ResidentProfile from './pages/resident/Profile'
import ProtectedRoute from './auth/ProtectedRoute'
import { Toaster } from 'react-hot-toast'

function App() {
  return (
    <BrowserRouter>
      {/* Toast notifications available globally */}
      <Toaster position="top-center" reverseOrder={false} />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Owner Routes — requires OWNER role */}
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["OWNER"]}><Dashboard /></ProtectedRoute>} />
        <Route path="/owner/dashboard" element={<ProtectedRoute allowedRoles={["OWNER"]}><Dashboard /></ProtectedRoute>} />
        <Route path="/owner/pg" element={<ProtectedRoute allowedRoles={["OWNER"]}><PgConfiguration /></ProtectedRoute>} />
        <Route path="/owner/rooms" element={<ProtectedRoute allowedRoles={["OWNER"]}><RoomsManagement /></ProtectedRoute>} />
        <Route path="/owner/residents" element={<ProtectedRoute allowedRoles={["OWNER"]}><ResidentManagement /></ProtectedRoute>} />
        <Route path="/owner/payments" element={<ProtectedRoute allowedRoles={["OWNER"]}><PaymentManagement /></ProtectedRoute>} />
        <Route path="/owner/complaints" element={<ProtectedRoute allowedRoles={["OWNER"]}><ComplaintManagement /></ProtectedRoute>} />
        <Route path="/owner/announcements" element={<ProtectedRoute allowedRoles={["OWNER"]}><ReminderManagement /></ProtectedRoute>} />
        <Route path="/owner/expenses" element={<ProtectedRoute allowedRoles={["OWNER"]}><ExpenseManagement /></ProtectedRoute>} />

        {/* Resident Routes — requires RESIDENT role */}
        <Route path="/resident/dashboard" element={<ProtectedRoute allowedRoles={["RESIDENT"]}><ResidentDashboard /></ProtectedRoute>} />
        <Route path="/resident/payments" element={<ProtectedRoute allowedRoles={["RESIDENT"]}><MyPayments /></ProtectedRoute>} />
        <Route path="/resident/complaints" element={<ProtectedRoute allowedRoles={["RESIDENT"]}><MyComplaints /></ProtectedRoute>} />
        <Route path="/resident/announcements" element={<ProtectedRoute allowedRoles={["RESIDENT"]}><PropertyUpdates /></ProtectedRoute>} />
        <Route path="/resident/profile" element={<ProtectedRoute allowedRoles={["RESIDENT"]}><ResidentProfile /></ProtectedRoute>} />

        {/* Access Control */}
        <Route path="/unauthorized" element={<div className="flex items-center justify-center h-screen font-bold text-red-500">Unauthorized Access - Role Mismatch</div>} />

        {/* Redirect generic /owner and /resident */}
        <Route path="/owner" element={<Navigate to="/owner/dashboard" replace />} />
        <Route path="/resident" element={<Navigate to="/resident/dashboard" replace />} />

        {/* Legacy Route Redirects for Announcements Standardization */}
        <Route path="/owner/reminders" element={<Navigate to="/owner/announcements" replace />} />
        <Route path="/resident/updates" element={<Navigate to="/resident/announcements" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App;

