
import {
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'

import {
  Jobs,
  Skills,
  Evidence,
  Analysis,
  Roadmap,
  Progress,
  Profile
} from './pages/CareerPages'

export default function App() {

  const pages = [
    ['/dashboard', Dashboard],
    ['/jobs', Jobs],
    ['/skills', Skills],
    ['/evidence', Evidence],
    ['/analysis', Analysis],
    ['/roadmap', Roadmap],
    ['/progress', Progress],
    ['/profile', Profile]
  ]

  return (

    <Routes>

      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      {pages.map(([path, Component]) => (

        <Route
          key={path}
          path={path}
          element={
            <ProtectedRoute>
              <Component />
            </ProtectedRoute>
          }
        />

      ))}

      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />

    </Routes>

  )
}
