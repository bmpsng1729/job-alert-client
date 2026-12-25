import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'

const links = [
  // The logo also links home, so phones can leave this one out
  { to: '/', label: 'Home', className: 'hidden sm:block' },
  { to: '/jobs', label: 'My jobs' },
  { to: '/admin', label: 'Admin' },
]

export default function Navbar() {
  const { user, signOut } = useAuth()
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-panel">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
        <Link to="/" className="flex items-center gap-2 whitespace-nowrap text-xl font-semibold">
          <span className="grid size-8 place-items-center rounded-lg bg-stamp text-white">J</span>
          Job Alert
        </Link>
        <div className="flex items-center gap-3 sm:gap-6">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `whitespace-nowrap ${link.className ?? ''} ${isActive ? 'font-medium' : 'text-mute hover:text-ink'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <button type="button" onClick={signOut} className="btn-ghost btn-small">
              Sign out
            </button>
          ) : (
            <Link to="/register" className="btn-primary btn-small">
              Register
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}
