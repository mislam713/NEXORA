
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Brain, Target, Upload,
  TrendingUp, BookOpen, CheckCircle
} from 'lucide-react'

import {
  LineChart, Line, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'

import Sidebar from '../components/Sidebar'
import { api } from '../api'

const input = 'border border-slate-300 rounded-lg p-3 w-full'
const button = 'bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-5 py-3 font-semibold'
const panel = 'bg-white rounded-xl p-6 shadow-sm border border-slate-200'

function Layout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <main className="flex-1 min-w-0 p-8">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="text-slate-500 mt-2 mb-8">
          {subtitle}
        </p>
        {children}
      </main>
    </div>
  )
}

function Message({ text }) {
  return text ? (
    <div className="bg-indigo-50 text-indigo-700 p-4 rounded-lg my-4">
      {text}
    </div>
  ) : null
}


// MEMBER 3 - JOB EXPLORER

export function Jobs() {

  const [jobs, setJobs] = useState([])
  const [departments, setDepartments] = useState([])
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('')
  const [goal, setGoal] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api('jobs').then(setJobs).catch(e => setMessage(e.message))
    api('departments').then(setDepartments).catch(e => setMessage(e.message))
  }, [])

  async function search() {
    try {
      const response = await fetch(
        `/api/search-jobs/?q=${encodeURIComponent(query)}&department=${encodeURIComponent(department)}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access')}`
          }
        }
      )

      if (!response.ok) throw new Error('Search failed.')

      setJobs(await response.json())
      setMessage('')
    } catch (e) {
      setMessage(e.message)
    }
  }

  async function smartSearch() {
    try {
      setJobs(await api('ai-search', 'POST', { goal }))
      setMessage('Career goal matching completed.')
    } catch (e) {
      setMessage(e.message)
    }
  }

  async function selectJob(id) {
    try {
      await api('target-job', 'POST', { job_id: id })
      navigate('/skills')
    } catch (e) {
      setMessage(e.message)
    }
  }

  return (
    <Layout
      title="Explore Careers"
      subtitle="Find the right career based on your interests."
    >

      <div className="bg-linear-to-r from-indigo-600 to-violet-600 rounded-2xl p-7 text-white mb-6">

        <h2 className="text-2xl font-bold flex gap-3">
          <Brain /> Smart Career Assistant
        </h2>

        <p className="my-3">
          Describe your career goal in simple words.
        </p>

        <textarea
          className="w-full bg-white text-slate-900 rounded-lg p-4"
          placeholder="I want to work with Python and Machine Learning..."
          value={goal}
          onChange={e => setGoal(e.target.value)}
        />

        <button
          onClick={smartSearch}
          className="bg-white text-indigo-700 px-5 py-3 rounded-lg mt-3 font-bold"
        >
          Find Matching Careers
        </button>

      </div>

      <div className={`${panel} flex gap-3 mb-6`}>

        <input
          className={input}
          placeholder="Search job or skill..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && search()}
        />

        <select
          className={input}
          value={department}
          onChange={e => setDepartment(e.target.value)}
        >
          <option value="">All Departments</option>

          {departments.map(d => (
            <option key={d.id} value={d.name}>
              {d.name}
            </option>
          ))}

        </select>

        <button className={button} onClick={search}>
          <Search size={20} />
        </button>

      </div>

      <Message text={message} />

      <p className="mb-4 text-slate-500">
        {jobs.length} careers found
      </p>

      <div className="grid lg:grid-cols-2 gap-5">

        {jobs.map(job => (

          <div className={panel} key={job.id}>

            <Target className="text-indigo-600 mb-3" />

            <h2 className="text-xl font-bold">
              {job.title}
            </h2>

            <p className="text-indigo-600 text-sm">
              {job.department_name}
            </p>

            <p className="my-3 text-slate-500">
              {job.description}
            </p>

            {job.reason && (
              <p className="bg-violet-50 p-3 rounded my-3 text-sm">
                {job.reason}
              </p>
            )}

            <div className="flex flex-wrap gap-2 my-4">

              {job.requirements.map(r => (
                <span
                  key={r.id}
                  className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm"
                >
                  {r.skill_name} · L{r.required_level}
                </span>
              ))}

            </div>

            <button
              className={button}
              onClick={() => selectJob(job.id)}
            >
              Select Target Job
            </button>

          </div>

        ))}

      </div>

    </Layout>
  )
}


// MEMBER 4 - SKILL ASSESSMENT

export function Skills() {

  const [skills, setSkills] = useState([])
  const [message, setMessage] = useState('')
  const [target, setTarget] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    api('student-skills').then(setSkills).catch(e => setMessage(e.message))
    api('target-job').then(setTarget).catch(e => setMessage(e.message))
  }, [])

  function changeLevel(id, level) {
    setSkills(old => old.map(s =>
      s.id === id ? { ...s, level: Number(level) } : s
    ))
  }

  async function save() {
    try {
      await Promise.all(skills.map(s =>
        api('student-skills', 'POST', {
          skill_id: s.id,
          level: s.level
        })
      ))

      setMessage('All skills saved successfully.')
      return true

    } catch (e) {
      setMessage(e.message)
      return false
    }
  }

  const visible = target
    ? skills.filter(s =>
        target.requirements.some(r => r.skill === s.id)
      )
    : skills

  return (
    <Layout
      title="My Skills"
      subtitle="Assess your current proficiency from 0 to 5."
    >

      <div className={`${panel} mb-5`}>
        <h2 className="font-bold text-xl">
          {target ? target.title : 'All Skills'}
        </h2>
        <p className="text-slate-500 mt-2">
          0 = No knowledge · 1 = Beginner · 2 = Basic ·
          3 = Intermediate · 4 = Advanced · 5 = Expert
        </p>
      </div>

      <Message text={message} />

      <div className="grid lg:grid-cols-2 gap-4">

        {visible.map(skill => (

          <div className={panel} key={skill.id}>

            <div className="flex justify-between">
              <h3 className="font-bold">{skill.name}</h3>
              <span className="text-indigo-600 font-bold">
                {skill.level}/5
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="5"
              value={skill.level}
              onChange={e => changeLevel(skill.id, e.target.value)}
              className="w-full mt-5 accent-indigo-600"
            />

            <div className="flex justify-between text-xs text-slate-500">
              <span>Beginner</span>
              <span>Expert</span>
            </div>

          </div>

        ))}

      </div>

      <div className="flex gap-4 mt-6">

        <button className={button} onClick={save}>
          Save Skills
        </button>

        <button
          className={button}
          onClick={async () => {
            if (await save()) navigate('/analysis')
          }}
        >
          Save & Analyze
        </button>

      </div>

    </Layout>
  )
}


// MEMBER 4 - EVIDENCE VAULT

export function Evidence() {

  const [items, setItems] = useState([])
  const [title, setTitle] = useState('')
  const [type, setType] = useState('CV')
  const [file, setFile] = useState(null)
  const [url, setUrl] = useState('')
  const [message, setMessage] = useState('')

  function load() {
    api('evidence').then(setItems).catch(e => setMessage(e.message))
  }

  useEffect(load, [])

  async function upload(e) {

    e.preventDefault()

    const data = new FormData()

    data.append('title', title)
    data.append('evidence_type', type)

    if (type === 'Project') {
      data.append('url', url)
    } else if (file) {
      data.append('file', file)
    }

    try {
      const response = await fetch('/api/evidence/', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('access')}`
        },
        body: data
      })

      const result = await response.json()

      if (!response.ok) throw new Error(result.detail)

      setMessage(result.message)
      setTitle('')
      setUrl('')
      setFile(null)
      e.target.reset()
      setType('CV')
      load()

    } catch (err) {
      setMessage(err.message)
    }
  }

  async function download(id) {

    const response = await fetch(`/api/evidence/${id}/`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('access')}`
      }
    })

    if (!response.ok) {
      setMessage('Download failed.')
      return
    }

    const blob = await response.blob()
    const link = document.createElement('a')

    link.href = URL.createObjectURL(blob)
    link.download = 'evidence.pdf'
    link.click()

    URL.revokeObjectURL(link.href)
  }

  async function remove(id) {
    try {
      await api(`evidence/${id}`, 'DELETE')
      load()
    } catch (e) {
      setMessage(e.message)
    }
  }

  return (
    <Layout
      title="Evidence Vault"
      subtitle="Manage your CV, certificates and project links."
    >

      <form onSubmit={upload} className={`${panel} space-y-4`}>

        <h2 className="text-xl font-bold flex gap-2">
          <Upload /> Add Evidence
        </h2>

        <input
          className={input}
          placeholder="Evidence title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <select
          className={input}
          value={type}
          onChange={e => setType(e.target.value)}
        >
          <option>CV</option>
          <option>Certificate</option>
          <option>Project</option>
        </select>

        {type === 'Project' ? (

          <input
            className={input}
            type="url"
            placeholder="GitHub or project URL"
            value={url}
            onChange={e => setUrl(e.target.value)}
            required
          />

        ) : (

          <input
            type="file"
            accept=".pdf"
            onChange={e => setFile(e.target.files[0])}
            className={input}
            required
          />

        )}

        <p className="text-sm text-slate-500">
          PDF only. Maximum file size: 5 MB.
        </p>

        <button className={button}>Save Evidence</button>

      </form>

      <Message text={message} />

      <div className="space-y-4 mt-6">

        {items.map(item => (

          <div className={panel} key={item.id}>

            <h3 className="font-bold">{item.title}</h3>
            <p className="text-slate-500">{item.type}</p>

            <div className="flex gap-4 mt-3">

              {item.has_file && (
                <button
                  className="text-indigo-600"
                  onClick={() => download(item.id)}
                >
                  Download
                </button>
              )}

              {item.url && (
                <a
                  className="text-indigo-600"
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open Project
                </a>
              )}

              <button
                className="text-red-600"
                onClick={() => remove(item.id)}
              >
                Delete
              </button>

            </div>

          </div>

        ))}

      </div>

    </Layout>
  )
}


// MEMBER 5 - GAP ANALYSIS

const statusColors = {
  'Matched': 'bg-green-100 text-green-700',
  'Partial Gap': 'bg-amber-100 text-amber-700',
  'Missing': 'bg-red-100 text-red-700',
  'Eligibility Gap': 'bg-orange-100 text-orange-700',
  'Preferred Improvement': 'bg-blue-100 text-blue-700'
}

export function Analysis() {

  const [report, setReport] = useState(null)
  const [message, setMessage] = useState('')

  async function analyze() {
    try {
      setReport(await api('analysis', 'POST', {}))
      setMessage('Analysis saved to your progress history.')
    } catch (e) {
      setMessage(e.message)
    }
  }

  useEffect(() => {
    api('analysis').then(setReport).catch(e => setMessage(e.message))
  }, [])

  return (
    <Layout
      title="Gap Analysis"
      subtitle="Compare your current skills with job requirements."
    >

      <button className={button} onClick={analyze}>
        Generate & Save Analysis
      </button>

      <Message text={message} />

      {report && (
        <>

          <div className="bg-linear-to-r from-indigo-600 to-violet-600 text-white p-8 rounded-2xl my-6">

            <p>{report.job}</p>

            <h2 className="text-5xl font-bold my-4">
              {report.score}%
            </h2>

            <p>Career Readiness Score</p>

            <div className="bg-white/30 rounded-full h-3 mt-5">
              <div
                className="bg-white h-3 rounded-full"
                style={{ width: `${report.score}%` }}
              />
            </div>

            <p className="text-sm mt-4">
              Weighted skill match based on self-reported proficiency.
            </p>

          </div>

          <div className={`${panel} overflow-x-auto`}>

            <h2 className="font-bold text-xl mb-5">
              Skill Comparison Report
            </h2>

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-100">
                <tr>
                  {['Skill', 'Your Level', 'Required', 'Weight', 'Status'].map(h => (
                    <th className="p-3" key={h}>{h}</th>
                  ))}
                </tr>
              </thead>

              <tbody>

                {report.items.map((item, i) => (

                  <tr className="border-b border-slate-200" key={i}>

                    <td className="p-3 font-medium">{item.skill}</td>
                    <td className="p-3">{item.student_level}</td>
                    <td className="p-3">{item.required_level}</td>
                    <td className="p-3">{item.weight}</td>

                    <td className="p-3">
                      <span className={`px-3 py-1 rounded-full ${statusColors[item.status]}`}>
                        {item.status}
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

          <div className={`${panel} mt-5`}>

            <h3 className="font-bold">Score Calculation</h3>

            <p className="mt-3 text-slate-600">
              Weighted Match = Sum of Weight × min(Student Level /
              Required Level, 1) ÷ Total Weight × 100
            </p>

            <p className="text-sm text-slate-500 mt-2">
              Eligibility gaps are reported separately.
              This score is an estimate, not a hiring guarantee.
            </p>

          </div>

        </>
      )}

    </Layout>
  )
}


// MEMBER 5 - LEARNING ROADMAP

export function Roadmap() {

  const [report, setReport] = useState(null)
  const [completed, setCompleted] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    api('analysis').then(setReport).catch(e => setMessage(e.message))
    api('learning-progress').then(setCompleted).catch(e => setMessage(e.message))
  }, [])

  async function toggle(id, checked) {

    try {
      await api('learning-progress', 'POST', {
        skill_id: id,
        completed: checked
      })

      setCompleted(old =>
        checked
          ? [...old, id]
          : old.filter(x => x !== id)
      )

    } catch (e) {
      setMessage(e.message)
    }
  }

  const gaps = (report?.items || [])
    .filter(i => i.skill_id && i.status !== 'Matched')
    .sort((a, b) => b.weight - a.weight)

  return (
    <Layout
      title="Learning Roadmap"
      subtitle="Focus on your most important skill gaps first."
    >

      <Message text={message} />

      {report && gaps.length === 0 && (
        <div className={panel}>
          All target skills are matched!
        </div>
      )}

      {gaps.map((item, index) => (

        <div className={`${panel} mb-4`} key={item.skill_id}>

          <h2 className="font-bold text-xl flex gap-2">
            <BookOpen className="text-indigo-600" />
            Step {index + 1}: Learn {item.skill}
          </h2>

          <p className="my-3 text-slate-500">
            Improve from level {item.student_level}
            {' '}to level {item.required_level}.
          </p>

          {item.resources.map((resource, i) => (

            <a
              key={i}
              href={resource.url}
              target="_blank"
              rel="noreferrer"
              className="block text-indigo-600 my-2 underline"
            >
              {resource.title}
            </a>

          ))}

          <label className="flex gap-3 items-center mt-4">

            <input
              type="checkbox"
              checked={completed.includes(item.skill_id)}
              onChange={e => toggle(item.skill_id, e.target.checked)}
              className="accent-green-600 w-5 h-5"
            />

            Mark learning task complete

          </label>

        </div>

      ))}

    </Layout>
  )
}


// MEMBER 5 - PROGRESS DASHBOARD

export function Progress() {

  const [history, setHistory] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    api('analysis-history').then(setHistory).catch(e => setMessage(e.message))
  }, [])

  const [job, setJob] = useState('')

  const filtered = history.filter(
    h => h.job === (job || history.at(-1)?.job)
  )

  const latest = filtered.at(-1)?.score || 0
  const first = filtered[0]?.score || 0

  return (
    <Layout
      title="My Progress"
      subtitle="Track your career readiness over time."
    >

      <Message text={message} />

      <select
        className={`${input} mb-5`}
        value={job || history.at(-1)?.job || ''}
        onChange={e => setJob(e.target.value)}
      >

        <option value="">Select career</option>

        {[...new Set(history.map(h => h.job))].map(name => (
          <option key={name}>{name}</option>
        ))}

      </select>

      <div className="grid lg:grid-cols-3 gap-5 mb-6">

        {[
          ['Latest Score', `${latest}%`],
          ['Total Analyses', filtered.length],
          ['Score Change', `${(latest - first).toFixed(2)} pts`]
        ].map(([label, value]) => (

          <div className={panel} key={label}>
            <TrendingUp className="text-indigo-600 mb-3" />
            <p className="text-slate-500">{label}</p>
            <h2 className="text-3xl font-bold mt-2">{value}</h2>
          </div>

        ))}

      </div>

      <div className={panel}>

        <h2 className="text-xl font-bold mb-6">
          Readiness Trend
        </h2>

        {filtered.length ? (

          <ResponsiveContainer width="100%" height={300}>

            <LineChart data={filtered}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#4f46e5"
                strokeWidth={3}
              />
            </LineChart>

          </ResponsiveContainer>

        ) : (
          <p>No analysis history yet.</p>
        )}

      </div>

      <div className={`${panel} mt-6`}>

        <h2 className="text-xl font-bold mb-4">
          Analysis History
        </h2>

        {filtered.map(h => (

          <div
            className="flex justify-between border-b border-slate-200 py-4"
            key={h.id}
          >
            <span>{h.job}</span>
            <span>{h.date}</span>
            <strong className="text-indigo-600">{h.score}%</strong>
          </div>

        ))}

      </div>

    </Layout>
  )
}


// MEMBER 1 - PROFILE PAGE

export function Profile() {

  const [user, setUser] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    api('profile').then(setUser).catch(e => setMessage(e.message))
  }, [])

  async function save(e) {
    e.preventDefault()

    try {
      await api('profile', 'PATCH', {
        first_name: user.first_name,
        last_name: user.last_name,
        department: user.department,
        education: user.education,
        experience: user.experience
      })

      setMessage('Profile updated successfully.')

    } catch (e) {
      setMessage(e.message)
    }
  }

  return (
    <Layout
      title="My Profile"
      subtitle="Manage your personal and academic information."
    >

      <Message text={message} />

      {user && (

        <form onSubmit={save} className={`${panel} max-w-2xl space-y-4`}>

          <h2 className="font-bold text-xl">{user.username}</h2>

          <p className="text-slate-500">{user.email}</p>

          {[
            ['first_name', 'First Name'],
            ['last_name', 'Last Name'],
            ['department', 'Department'],
            ['education', 'Education'],
            ['experience', 'Experience (Years)']
          ].map(([key, label]) => (

            <div key={key}>

              <label className="block font-medium mb-2">
                {label}
              </label>

              <input
                className={input}
                type={key === 'experience' ? 'number' : 'text'}
                min={key === 'experience' ? 0 : undefined}
                value={user[key] ?? ''}
                onChange={e => setUser({
                  ...user,
                  [key]: e.target.value
                })}
              />

            </div>

          ))}

          <button className={button}>Save Profile</button>

        </form>

      )}

    </Layout>
  )
}
