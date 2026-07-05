import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'
import Sidebar from '../components/Sidebar'
import TaskCard from '../components/TaskCard'
import TaskModal from '../components/TaskModal'
import '../styles/board.css'

const COLUMNS = [
  { key: 'TODO', label: 'To do' },
  { key: 'IN_PROGRESS', label: 'In progress' },
  { key: 'DONE', label: 'Done' },
]

export default function ProjectBoard() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [modalState, setModalState] = useState(null) // { mode: 'create'|'edit', status, task }
  const [dragOverCol, setDragOverCol] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId])

  const loadData = async () => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tasks/project/${projectId}`),
      ])
      setProject(projectRes.data)
      setTasks(tasksRes.data)
    } catch (err) {
      setError('Could not load this project.')
    }
  }

  const tasksByStatus = (status) => tasks.filter((t) => t.status === status)

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('taskId', task.id)
  }

  const handleDrop = async (e, status) => {
    e.preventDefault()
    setDragOverCol(null)
    const taskId = e.dataTransfer.getData('taskId')
    const task = tasks.find((t) => String(t.id) === taskId)
    if (!task || task.status === status) return

    // Optimistic update
    setTasks(tasks.map((t) => (t.id === task.id ? { ...t, status } : t)))
    try {
      await api.patch(`/tasks/${task.id}/status`, { status })
    } catch (err) {
      loadData() // revert on failure
    }
  }

  const openCreate = (status) => setModalState({ mode: 'create', status })
  const openEdit = (task) => setModalState({ mode: 'edit', task })
  const closeModal = () => setModalState(null)

  const handleSave = async (form) => {
    try {
      if (modalState.mode === 'create') {
        const { data } = await api.post('/tasks', { ...form, projectId: Number(projectId) })
        setTasks([...tasks, data])
      } else {
        const { data } = await api.put(`/tasks/${modalState.task.id}`, { ...form, projectId: Number(projectId) })
        setTasks(tasks.map((t) => (t.id === data.id ? data : t)))
      }
      closeModal()
    } catch (err) {
      setError('Could not save the task.')
    }
  }

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return
    await api.delete(`/tasks/${taskId}`)
    setTasks(tasks.filter((t) => t.id !== taskId))
    closeModal()
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content board-main">
        <header className="board-header">
          <button className="btn btn-ghost board-back" onClick={() => navigate('/')}>
            ← All projects
          </button>
          {project && (
            <>
              <h1 style={{ '--tag': project.colorTag }} className="board-title">
                <span className="board-title-dot" />
                {project.name}
              </h1>
              {project.description && <p className="dashboard-subtitle">{project.description}</p>}
            </>
          )}
        </header>

        {error && <div className="error-banner">{error}</div>}

        <div className="board-columns">
          {COLUMNS.map((col) => (
            <div
              key={col.key}
              className={`board-column ${dragOverCol === col.key ? 'board-column-active' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOverCol(col.key)
              }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => handleDrop(e, col.key)}
            >
              <div className="board-column-header">
                <span>{col.label}</span>
                <span className="board-column-count">{tasksByStatus(col.key).length}</span>
              </div>

              <div className="board-column-body">
                {tasksByStatus(col.key).map((task) => (
                  <TaskCard key={task.id} task={task} onDragStart={handleDragStart} onClick={openEdit} />
                ))}
              </div>

              <button className="board-add-task" onClick={() => openCreate(col.key)}>
                + Add task
              </button>
            </div>
          ))}
        </div>
      </main>

      {modalState && (
        <TaskModal
          initialStatus={modalState.status}
          task={modalState.task}
          onClose={closeModal}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}
