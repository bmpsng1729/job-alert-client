import { useState } from 'react'
import { initialsOf } from '../lib/names.js'

// The student's Google photo, or their initials when there is no photo or it does not load.
// `className` sets the size. The name is always written nearby, so screen readers skip this.
export default function Avatar({ user, className }) {
  // The address of a photo that did not load
  const [brokenUrl, setBrokenUrl] = useState(null)

  if (user.photoUrl && user.photoUrl !== brokenUrl) {
    return (
      <img
        src={user.photoUrl}
        alt=""
        // Google can refuse photos when it is told which site asks for them
        referrerPolicy="no-referrer"
        onError={() => setBrokenUrl(user.photoUrl)}
        className={`shrink-0 rounded-full object-cover ${className}`}
      />
    )
  }
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full bg-navy font-semibold text-white ${className}`}>
      {initialsOf(user)}
    </span>
  )
}
