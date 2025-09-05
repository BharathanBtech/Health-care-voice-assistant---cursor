import * as React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { ToolCreationPage } from './pages/ToolCreationPage'
import { VoiceInteractionPage } from './pages/VoiceInteractionPage'
import { ProviderConfigPage } from './pages/ProviderConfigPage'

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } />
          <Route path="/tools/create" element={
            <ProtectedRoute>
              <ToolCreationPage />
            </ProtectedRoute>
          } />
          <Route path="/tools/:toolId/voice" element={
            <ProtectedRoute>
              <VoiceInteractionPage />
            </ProtectedRoute>
          } />
          <Route path="/config/providers" element={
            <ProtectedRoute>
              <ProviderConfigPage />
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </AuthProvider>
  )
}

export default App
