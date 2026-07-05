import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import Sidebar from '../components/Sidebar'
import '../styles/dashboard.css'

const COLOR_OPTIONS = ['#F5A623', '#4FD1C5', '#8C7CF0', '#F06292', '#5FA8F5']

export default function Dashboard() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', colorTag: COLOR_OPTIONS[0] })
  const [error, setError] = useState('')

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/projects')
      setProjects(data)
    } catch (err) {
      setError('Could not load your projects.')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/projects', form)
      setProjects([data, ...projects])
      setShowForm(false)
      setForm({ name: '', description: '', colorTag: COLOR_OPTIONS[0] })
    } catch (err) {
      setError('Could not create the project.')
    }
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!window.confirm('Delete this project and all of its tasks?')) return
    await api.delete(`/projects/${id}`)
    setProjects(projects.filter((p) => p.id !== id))
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <header className="dashboard-header">
          <div>
            <h1>Your projects</h1>
            <p className="dashboard-subtitle">Boards you own, at a glance.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            + New project
          </button>
        </header>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="dashboard-empty">Loading…</p>
        ) : projects.length === 0 ? (
          <div className="dashboard-empty-state card">
            <h3>No projects yet</h3>
            <p>Create your first project to start organizing tasks on a board.</p>
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              + New project
            </button>
          </div>
        ) : (
          <div className="project-grid">
            {projects.map((p) => (
              <div
                key={p.id}
                className="project-card card"
                style={{ '--tag': p.colorTag }}
                onClick={() => navigate(`/projects/${p.id}`)}
              >
                <div className="project-card-bar" />
                <div className="project-card-body">
                  <h3>{p.name}</h3>
                  <p>{p.description || 'No description yet.'}</p>
                </div>
                <button className="btn btn-danger project-card-delete" onClick={(e) => handleDelete(p.id, e)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        {showForm && (
          <div className="modal-backdrop" onClick={() => setShowForm(false)}>
            <div className="modal card" onClick={(e) => e.stopPropagation()}>
              <h2>New project</h2>
              <form onSubmit={handleCreate}>
                <div className="field">
                  <label>Project name</label>
                  <input
                    required
                    autoFocus
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Website Redesign"
                  />
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="What is this project about?"
                  />
                </div>
                <div className="field">
                  <label>Color tag</label>
                  <div className="color-swatches">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        type="button"
                        key={c}
                        className={`swatch ${form.colorTag === c ? 'swatch-active' : ''}`}
                        style={{ background: c }}
                        onClick={() => setForm({ ...form, colorTag: c })}
                      />
                    ))}
                  </div>
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Create project
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
