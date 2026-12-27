import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="py-14">
      <h1 className="text-4xl font-semibold">Page not found</h1>
      <p className="mt-3 text-mute">Check the address, or go back to the home page.</p>
      <Link to="/" className="btn-primary mt-6">Home</Link>
    </section>
  )
}
