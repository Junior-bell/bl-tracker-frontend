import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import BLListPage from './pages/BLListPage'
import BLDetailPage from './pages/BLDetailPage'
import { isLoggedIn } from './utils/Auth'

function ProtectedRoute({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/bl" element={
          <ProtectedRoute><BLListPage /></ProtectedRoute>
        } />
        <Route path="/bl/:id" element={
          <ProtectedRoute><BLDetailPage /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App