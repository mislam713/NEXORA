
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'
import { api } from '../api'

export default function Register() {

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    department: '',
    password: ''
  })

  const [userId, setUserId] = useState('')
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  async function handleSubmit(e) {

    e.preventDefault()
    setError('')

    try {
      const result = await api(
        'register',
        'POST',
        form
      )

      setUserId(result.user_id)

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
          size={45}
          className="text-indigo-600 mx-auto"
        />

        <h1 className="text-3xl font-bold
          text-center mt-3">
          NEXORA
        </h1>

        <p className="text-center text-slate-500
          mb-6">
          Create your student account
        </p>

        {error && (
          <p className="bg-red-100 text-red-700
            p-3 rounded mb-4">
            {error}
          </p>
        )}

        {userId ? (

          <div className="text-center">

            <p className="text-green-600 font-bold">
              Registration Successful!
            </p>

            <p className="mt-4">Your User ID</p>

            <h2 className="text-2xl font-bold
              text-indigo-600 my-4">
              {userId}
            </h2>

            <p className="text-slate-500 mb-5">
              Save this ID for future login.
            </p>

            <Link
              to="/login"
              className="text-indigo-600 font-bold">
              Continue to Login
            </Link>

          </div>

        ) : (

          <form
            onSubmit={handleSubmit}
            className="space-y-4">

            {[
              ['first_name', 'First Name', 'text'],
              ['last_name', 'Last Name', 'text'],
              ['email', 'Email Address', 'email'],
              ['department', 'Department', 'text'],
              ['password', 'Password', 'password']
            ].map(([name, label, type]) => (

              <div key={name}>

                <label className="text-sm font-medium">
                  {label}
                </label>

                <input
                  name={name}
                  type={type}
                  value={form[name]}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-300
                    rounded-lg p-3 mt-1"
                />

              </div>

            ))}

            <button
              className="w-full bg-indigo-600
                text-white rounded-lg p-3 font-bold">

              Create Account

            </button>

            <p className="text-center text-sm">

              Already registered?{' '}

              <Link
                to="/login"
                className="text-indigo-600 font-bold">

                Login

              </Link>

            </p>

          </form>

        )}

      </div>

    </div>

  )
}
