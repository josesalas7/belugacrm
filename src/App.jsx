import React, { createContext, useContext, useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { CRMProvider } from './context/CRMContext'
import Layout from './components/Layout'
import Pipeline from './pages/Pipeline'
import LeadDetail from './pages/LeadDetail'
import Leads from './pages/Leads'
import WhatsApp from './pages/WhatsApp'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'

const ThemeContext = createContext()

export function useTheme() {
  return useContext(ThemeContext)
}

function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false
    const saved = localStorage.getItem('beluga-theme')
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    const root = document.documentElement
    if (dark) {
      root.classList.add('dark')
      localStorage.setItem('beluga-theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('beluga-theme', 'light')
    }
  }, [dark])

  const toggle = () => setDark(d => !d)

  return (
    <ThemeContext.Provider value={{ dark, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <CRMProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Navigate to="/pipeline" replace />} />
              <Route path="/pipeline" element={<Pipeline />} />
              <Route path="/leads" element={<Leads />} />
              <Route path="/lead/:id" element={<LeadDetail />} />
              <Route path="/whatsapp" element={<WhatsApp />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CRMProvider>
    </ThemeProvider>
  )
}
