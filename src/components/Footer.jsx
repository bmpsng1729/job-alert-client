import { Link } from 'react-router-dom'
import { site } from '../config/site.js'

const columns = [
  {
    title: 'Explore',
    links: [
      { to: '/', label: 'Home' },
      { to: '/#how', label: 'How it works' },
      { to: '/register', label: 'Create your profile' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/privacy', label: 'Privacy notice' },
      { to: '/terms', label: 'Terms of use' },
      { to: '/disclaimer', label: 'Disclaimer' },
      { to: '/contact', label: 'Contact and grievances' },
      { to: '/my-data', label: 'My data' },
    ],
  },
]

const year = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-line bg-panel">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]">
        <div className="sm:col-span-2 md:col-span-1">
          <p className="font-display text-2xl font-semibold">{site.name}</p>
          <p className="mt-3 max-w-sm text-mute">
            Government jobs matched to your age, qualification and category.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="font-semibold">{column.title}</h2>
            <ul className="mt-2 md:mt-4 md:space-y-3">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="inline-block py-2.5 text-mute hover:text-stamp-text md:py-0">{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-sm text-mute md:flex-row md:justify-between">
          <p>© {year} {site.name}</p>
          <p>Not a government website. Confirm details in the official notification.</p>
        </div>
      </div>
    </footer>
  )
}
