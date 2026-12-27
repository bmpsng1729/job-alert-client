import { useState } from 'react'

// Switches between light and dark mode and remembers the choice on this device.
// index.html sets the first value of data-theme before the page is drawn. The colours are in index.css.
export default function ThemeButton() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  const isDark = theme === 'dark'

  function changeTheme() {
    const newTheme = isDark ? 'light' : 'dark'
    document.documentElement.dataset.theme = newTheme
    setTheme(newTheme)
    try {
      localStorage.setItem('theme', newTheme)
    } catch {
      // The browser blocks storage. The theme still works until the page is closed.
    }
  }

  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <button
      type="button"
      onClick={changeTheme}
      aria-label={label}
      title={label}
      className="mr-1 grid h-11 w-10 shrink-0 cursor-pointer place-items-center rounded-lg text-mute hover:bg-sky hover:text-ink sm:mr-0 md:size-9"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {isDark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
        )}
      </svg>
    </button>
  )
}
