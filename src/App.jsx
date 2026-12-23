import { Route, Routes } from 'react-router-dom'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'
import ScrollManager from './components/ScrollManager.jsx'
import { policies } from './content/policies.js'
import Admin from './pages/Admin.jsx'
import Home from './pages/Home.jsx'
import Policy from './pages/Policy.jsx'
import Register from './pages/Register.jsx'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollManager />
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<Admin />} />
          {Object.entries(policies).map(([slug, policy]) => (
            <Route key={slug} path={`/${slug}`} element={<Policy policy={policy} />} />
          ))}
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
