
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Target, Brain, TrendingUp } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { api } from '../api'

export default function Dashboard() {

  const [user, setUser] = useState(null)
  const [report, setReport] = useState(null)
  const [progress, setProgress] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {

    api('profile').then(setUser).catch(e => setError(e.message))

    api('analysis').then(setReport).catch(() => {})

    api('learning-progress').then(setProgress).catch(() => {})

  }, [])

  const skills = (report?.items || []).filter(i => i.skill_id)

  const matched = skills.filter(
    i => i.status === 'Matched'
  ).length

  const gaps = skills.filter(
    i => i.status !== 'Matched'
  )

  const finished = gaps.filter(
    i => progress.includes(i.skill_id)
  ).length

  const percentage = gaps.length
    ? Math.round(finished / gaps.length * 100)
    : report ? 100 : 0

  const cards = [
    [
      'Career Readiness',
      report ? `${report.score}%` : 'Not assessed',
      Target
    ],
    [
      'Skills Matched',
      report ? `${matched}/${skills.length}` : 'Not assessed',
      Brain
    ],
    [
      'Learning Progress',
      `${percentage}%`,
      TrendingUp
    ]
  ]

  return (

    <div className="flex min-h-screen bg-slate-100">

      <Sidebar />

      <main className="flex-1 p-8">

        <div className="flex justify-between mb-8">

          <h1 className="text-3xl font-bold">
            Dashboard
          </h1>

          <span>{user?.username}</span>

        </div>

        {error && (
          <p className="bg-red-100 p-3 rounded mb-4">
            {error}
            {' '}
            <Link to="/login" className="underline">
              Login again
            </Link>
          </p>
        )}

        <div className="bg-linear-to-r from-indigo-600 to-violet-600 text-white p-8 rounded-2xl">

          <h2 className="text-3xl font-bold">

            Welcome, {user?.first_name || 'Student'}!

          </h2>

          <p className="mt-3">
            Know the job. Know yourself. See the gap. Close it.
          </p>

          <Link
            to="/jobs"
            className="inline-block bg-white text-indigo-600 font-bold px-5 py-3 rounded-lg mt-6"
          >
            Explore Careers
          </Link>

        </div>

        <div className="grid lg:grid-cols-3 gap-5 mt-8">

          {cards.map(([name, value, Icon]) => (

            <div
              className="bg-white p-6 rounded-xl shadow-sm"
              key={name}
            >

              <Icon className="text-indigo-600 mb-4" />

              <p className="text-slate-500">{name}</p>

              <h2 className="text-2xl font-bold mt-3">
                {value}
              </h2>

            </div>

          ))}

        </div>

        <div className="bg-white rounded-xl p-6 mt-6">

          <h2 className="text-xl font-bold">
            Your Target Career
          </h2>

          <p className="mt-3 text-slate-500">
            {report?.job || 'No target career selected yet.'}
          </p>

          <Link
            to="/analysis"
            className="inline-block text-indigo-600 mt-4 font-bold"
          >
            View Gap Analysis
          </Link>

        </div>

        {user?.is_staff && (

          <a
            href="http://127.0.0.1:8000/admin/"
            target="_blank"
            rel="noreferrer"
            className="inline-block bg-slate-900 text-white p-4 rounded-lg mt-6"
          >
            Open Admin Management
          </a>

        )}

      </main>

    </div>

  )
}
