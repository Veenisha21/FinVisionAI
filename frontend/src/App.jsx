import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import InteractiveAnalytics from './pages/InteractiveAnalytics';
import AIVealthCoach from './pages/AIVealthCoach';
import Goals from './pages/Goals';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col">
          <Navbar />
          <div className="grow">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Private routes */}
              <Route 
                path="/" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/analytics" 
                element={
                  <ProtectedRoute>
                    <InteractiveAnalytics />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/advisor" 
                element={
                  <ProtectedRoute>
                    <AIVealthCoach />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/goals" 
                element={
                  <ProtectedRoute>
                    <Goals />
                  </ProtectedRoute>
                } 
              />

              {/* Fallback redirect */}
              <Route path="*" element={<Login />} />
            </Routes>
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
