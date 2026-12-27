import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.js'
import { firstNameOf } from '../lib/names.js'
import Avatar from './Avatar.jsx'
import SignOutButton from './SignOutButton.jsx'
import ThemeButton from './ThemeButton.jsx'

const links = [
  // Phones have no room for these two. The logo and the photo link to the same pages
  { to: '/', label: 'Home', className: 'hidden sm:block' },
  { to: '/dashboard', label: 'Dashboard', className: 'hidden md:block', studentOnly: true, signedInOnly: true },
  { to: '/jobs', label: 'My jobs', studentOnly: true },
]

export default function Navbar() {
  const { user, loading } = useAuth()
  const isAdmin = Boolean(user?.adminRole)
  // The first page of a signed-in user
  const startPage = isAdmin ? '/admin' : '/dashboard'
  const visibleLinks = links.filter((link) => {
    if (link.studentOnly && isAdmin) return false
    if (link.signedInOnly && !user) return false
    return true
  })
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-panel">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-5 py-2 md:py-3">
        <Link to={user ? startPage : '/'} className="flex min-h-11 items-center gap-2 whitespace-nowrap text-xl font-semibold md:min-h-9">
          <span className="grid size-8 place-items-center rounded-lg bg-stamp text-white">J</span>
          {/* Signed-in phones and very narrow phones need the room for the menu, so only screen readers get the name there */}
          <span className={user ? 'sr-only sm:not-sr-only' : 'sr-only min-[360px]:not-sr-only'}>Job Alert</span>
        </Link>
        <div className="flex items-center sm:gap-6">
          {visibleLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `px-1.5 py-2.5 whitespace-nowrap sm:px-0 md:py-0 ${link.className ?? ''} ${isActive ? 'font-medium' : 'text-mute hover:text-ink'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <ThemeButton />
          {/* While the sign-in is being checked, we do not know which button is right */}
          {loading && <span role="status" className="px-1.5 text-sm text-mute">Checking...</span>}
          {user && (
            <>
              <Link to={startPage} title={user.fullName ?? user.email} className="mr-2 flex min-h-11 shrink-0 items-center gap-2 sm:mr-0 md:min-h-9">
                <Avatar user={user} className="size-9 text-sm" />
                <span className="sr-only max-w-32 lg:not-sr-only lg:truncate">{firstNameOf(user) || 'My account'}</span>
              </Link>
              <SignOutButton className="btn-ghost btn-small whitespace-nowrap" />
            </>
          )}
          {!loading && !user && (
            <Link to="/register" className="btn-primary btn-small">
              Register
            </Link>
          )}
        </div>
      </nav>
    </header>
  )
}
