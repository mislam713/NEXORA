
import { Link, useNavigate } from 'react-router-dom'

import {
  LayoutDashboard,
  Search,
  Brain,
  FileText,
  ChartNoAxesCombined,
  BookOpen,
  User,
  LogOut,
  GraduationCap
} from 'lucide-react'

export default function Sidebar() {

  const navigate = useNavigate()

  const menus = [
    ['Dashboard', '/dashboard', LayoutDashboard],
    ['Explore Careers', '/jobs', Search],
    ['My Skills', '/skills', Brain],
    ['Evidence Vault', '/evidence', FileText],
    ['Gap Analysis', '/analysis', ChartNoAxesCombined],
    ['Learning Roadmap', '/roadmap', BookOpen],
    ['My Progress', '/progress', ChartNoAxesCombined],
    ['My Profile', '/profile', User]
  ]

  function logout() {

    localStorage.removeItem('access')
    localStorage.removeItem('refresh')

    navigate('/login')
  }

  return (

    <aside className="w-64 shrink-0 min-h-screen
      bg-slate-950 text-white p-5">

      <div className="flex items-center gap-3
        mb-10">

        <GraduationCap
          className="text-indigo-400"
          size={32}
        />

        <h1 className="text-2xl font-bold">
          NEXORA
        </h1>

      </div>

      <nav className="space-y-2">

        {menus.map(([name, path, Icon]) => (

          <Link
            key={path}
            to={path}
            className="flex items-center gap-3
              p-3 rounded-lg text-slate-300
              hover:bg-indigo-600 hover:text-white">

            <Icon size={20} />

            {name}

          </Link>

        ))}

      </nav>

      <button
        onClick={logout}
        className="flex items-center gap-3
          mt-12 text-red-400 p-3">

        <LogOut size={20} />

        Logout

      </button>

    </aside>

  )
}
