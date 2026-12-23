import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'

const links = [
  { to: '/', label: 'Home' },
  { to: '/admin', label: 'Admin' },
]

export default function Navbar() {
  const { user, signOut } = useAuth()
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-ink/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
        <Link to="/" className="flex items-center gap-2 whitespace-nowrap font-display text-xl font-extrabold">
          <span className="grid size-8 place-items-center rounded-lg bg-saffron text-ink">J</span>
          Job Alert
        </Link>
        <div className="flex items-center gap-3 sm:gap-6">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? 'font-bold' : 'text-mute hover:text-white')}
            >
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <button type="button" onClick={signOut} className="btn-ghost !px-4 !py-2 text-sm">
              Sign out
            </button>
          ) : (
            <Link to="/register" className="btn-primary !px-4 !py-2 text-sm">
              Register
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}
