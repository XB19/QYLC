import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Index from './pages/Index'
import About from './pages/About'
import Axes from './pages/Axes'
import Process from './pages/Process'
import Prizes from './pages/Prizes'
import Laureates from './pages/Laureates'
import LaureatesDetail from './pages/LaureatesDetail'
import Apply from './pages/Apply'
import Contact from './pages/Contact'

import { AuthProvider } from './admin/AuthContext'
import ProtectedRoute from './admin/ProtectedRoute'
import AdminLayout from './admin/AdminLayout'
import Login from './admin/pages/Login'
import Dashboard from './admin/pages/Dashboard'
import CandidaturesList from './admin/pages/CandidaturesList'
import CandidatureDetail from './admin/pages/CandidatureDetail'
import MessagesList from './admin/pages/MessagesList'
import MessageDetail from './admin/pages/MessageDetail'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Index />} />
          <Route path="a-propos" element={<About />} />
          <Route path="axes-strategiques" element={<Axes />} />
          <Route path="processus" element={<Process />} />
          <Route path="prix" element={<Prizes />} />
          <Route path="laureats" element={<Laureates />} />
          <Route path="laureats/:edition" element={<LaureatesDetail />} />
          <Route path="postuler" element={<Apply />} />
          <Route path="contact" element={<Contact />} />
        </Route>

        <Route path="organisateur/connexion" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="organisateur" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="candidatures" element={<CandidaturesList />} />
            <Route path="candidatures/:pk" element={<CandidatureDetail />} />
            <Route path="messages" element={<MessagesList />} />
            <Route path="messages/:pk" element={<MessageDetail />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  )
}
