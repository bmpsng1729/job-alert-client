import { Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Admin from './pages/Admin.jsx'
import Home from './pages/Home.jsx'
import Register from './pages/Register.jsx'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
    </div>
  )
}
