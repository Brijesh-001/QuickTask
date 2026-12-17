import { useEffect, useState } from 'react'
import axios from 'axios'
import { CheckCircle2, ClipboardList, Plus, Trash2 } from 'lucide-react'
import './App.css'

const API_ORIGIN = import.meta.env.DEV ? 'http://localhost:5000' : 'https://quicktask-koy6.onrender.com'
const API = `${API_ORIGIN}/api/tasks`

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [busyTaskId, setBusyTaskId] = useState(null)
  const [error, setError] = useState('')

  const fetchTasks = async () => {
    try {
      const response = await axios.get(API)
      setTasks(response.data)
      setError('')
    } catch {
      setError('Unable to load your tasks. Check that the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    axios.get(API)
      .then((response) => {
        setTasks(response.data)
        setError('')
      })
      .catch(() => {
        setError('Unable to load your tasks. Check that the backend is running.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const addTask = async (event) => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return

    setSaving(true)
    setError('')
    try {
      await axios.post(API, { title: trimmedTitle, description: description.trim() })
      setTitle('')
      setDescription('')
      await fetchTasks()
    } catch {
      setError('Could not add the task. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const toggleTask = async (task) => {
    setBusyTaskId(task._id)
    setError('')
    try {
      await axios.put(`${API}/${task._id}`, { completed: !task.completed })
      await fetchTasks()
    } catch {
      setError('Could not update the task. Please try again.')
    } finally {
      setBusyTaskId(null)
    }
  }

  const deleteTask = async (id) => {
    setBusyTaskId(id)
    setError('')
    try {
      await axios.delete(`${API}/${id}`)
      await fetchTasks()
    } catch {
      setError('Could not delete the task. Please try again.')
    } finally {
      setBusyTaskId(null)
    }
  }

  const completed = tasks.filter((task) => task.completed).length
  const pending = tasks.length - completed

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand-mark" aria-hidden="true">
          <CheckCircle2 size={25} />
        </div>
        <p className="eyebrow">YOUR DAY, IN GOOD ORDER</p>
        <h1>QuickTask</h1>
        <p className="subtitle">A little progress adds up. What will you get done?</p>
      </header>

      <main className="content">
        <section className="stats" aria-label="Task summary">
          <article className="stat-card">
            <span className="stat-value">{tasks.length}</span>
            <span className="stat-label">Total tasks</span>
          </article>
          <article className="stat-card">
            <span className="stat-value">{pending}</span>
            <span className="stat-label">To do</span>
          </article>
          <article className="stat-card">
            <span className="stat-value">{completed}</span>
            <span className="stat-label">Completed</span>
          </article>
        </section>

        <section className="panel task-form-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">MAKE IT HAPPEN</p>
              <h2>Add a task</h2>
            </div>
            <span className="heading-icon" aria-hidden="true"><Plus size={20} /></span>
          </div>
          <form className="task-form" onSubmit={addTask}>
            <label htmlFor="task-title">Task title</label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What needs to be done?"
              required
              maxLength={120}
            />
            <label htmlFor="task-description">Description <span>(optional)</span></label>
            <textarea
              id="task-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add a few details..."
              rows={3}
              maxLength={500}
            />
            <button className="primary-button" type="submit" disabled={saving || !title.trim()}>
              <Plus size={18} />
              {saving ? 'Adding task...' : 'Add task'}
            </button>
          </form>
        </section>

        <section className="panel task-list-panel">
          <div className="section-heading list-heading">
            <div>
              <p className="eyebrow">YOUR CHECKLIST</p>
              <h2>My tasks <span className="task-count">{tasks.length}</span></h2>
            </div>
            <ClipboardList className="list-icon" size={23} aria-hidden="true" />
          </div>

          {error && <p className="error-message" role="alert">{error}</p>}
          {loading && <p className="state-message">Loading your tasks...</p>}
          {!loading && !error && tasks.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon"><ClipboardList size={25} /></span>
              <h3>A fresh start</h3>
              <p>No tasks yet. Add one above and get going.</p>
            </div>
          )}

          {!loading && tasks.length > 0 && (
            <ul className="task-list">
              {tasks.map((task) => (
                <li className={`task-item${task.completed ? ' is-completed' : ''}`} key={task._id}>
                  <label className="task-check">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      disabled={busyTaskId === task._id}
                      onChange={() => toggleTask(task)}
                      aria-label={`${task.completed ? 'Mark' : 'Complete'} ${task.title}`}
                    />
                    <span className="custom-checkbox" aria-hidden="true">
                      {task.completed && <CheckCircle2 size={20} />}
                    </span>
                  </label>
                  <div className="task-info">
                    <h3>{task.title}</h3>
                    {task.description && <p>{task.description}</p>}
                    <span className="task-status">{task.completed ? 'Completed' : 'In progress'}</span>
                  </div>
                  <button
                    className="delete-button"
                    type="button"
                    onClick={() => deleteTask(task._id)}
                    disabled={busyTaskId === task._id}
                    aria-label={`Delete ${task.title}`}
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <footer className="app-footer">One task at a time. You’ve got this.</footer>
      </main>
    </div>
  )
}

export default App
