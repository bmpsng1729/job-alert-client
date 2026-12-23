import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <section className="text-center">
      <h1 className="text-3xl font-bold">Government job alerts that match your profile</h1>
      <p className="mt-3 text-gray-600">Register once and get the jobs you are eligible for.</p>
      <Link
        to="/register"
        className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
      >
        Get started
      </Link>
    </section>
  )
}
