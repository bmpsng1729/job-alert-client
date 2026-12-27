import { Outlet, Route, Routes } from 'react-router-dom'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'
import ScrollManager from './components/ScrollManager.jsx'
import { policies } from './content/policies.js'
import Admin from './pages/Admin.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Home from './pages/Home.jsx'
import JobDetails from './pages/JobDetails.jsx'
import Jobs from './pages/Jobs.jsx'
import MyData from './pages/MyData.jsx'
import NotFound from './pages/NotFound.jsx'
import Policy from './pages/Policy.jsx'
import Register from './pages/Register.jsx'

function PageContainer() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-24">
      <Outlet />
    </div>
  )
}

export default function App() {
  return (
    <div className="flex min-h-svh flex-col">
      <ScrollManager />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route element={<PageContainer />}>
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/my-data" element={<MyData />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
            {Object.entries(policies).map(([slug, policy]) => (
              <Route key={slug} path={`/${slug}`} element={<Policy policy={policy} />} />
            ))}
          </Route>
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
