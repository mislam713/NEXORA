
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'
import { api } from '../api'

export default function Login() {

  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleLogin(e) {

    e.preventDefault()
    setError('')

    try {

      localStorage.removeItem('access')
      localStorage.removeItem('refresh')

      const result = await api(
        'login',
        'POST',
        { username, password }
      )

      localStorage.setItem(
        'access',
        result.access
      )

      localStorage.setItem(
        'refresh',
        result.refresh
      )

      navigate('/dashboard')

    } catch (err) {

      setError(err.message)

    }
  }

  return (

    <div className="min-h-screen bg-slate-950
      flex items-center justify-center p-6">

      <div className="bg-white rounded-2xl
        p-8 w-full max-w-md shadow-xl">

        <GraduationCap
          size={50}
          className="mx-auto text-indigo-600"
        />

        <h1 className="text-3xl font-bold
          text-center mt-4">
          NEXORA
        </h1>

        <p className="text-center text-slate-500
          mt-2 mb-8">

          Welcome back to your career journey

        </p>

        {error && (

          <p className="bg-red-100 text-red-700
            p-3 rounded mb-4">
            {error}
          </p>

        )}

        <form
          onSubmit={handleLogin}
          className="space-y-5">

          <div>

            <label className="font-medium text-sm">
              User ID
            </label>

            <input
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Enter your User ID"
              required
              className="w-full border border-slate-300
                rounded-lg p-3 mt-2"
            />

          </div>

          <div>

            <label className="font-medium text-sm">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full border border-slate-300
                rounded-lg p-3 mt-2"
            />

          </div>

          <button
            className="w-full bg-indigo-600
              text-white rounded-lg p-3 font-bold">

            Sign In

          </button>

          <p className="text-center text-sm">

            Don't have an account?{' '}

            <Link
              to="/register"
              className="text-indigo-600 font-bold">

              Register

            </Link>

          </p>

        </form>

      </div>

    </div>

  )
}
