import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/sidebar.css'

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const initials = (user?.fullName || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-brand">
        <span className="auth-brand-mark">TF</span>
        <span>TaskFlow</span>
      </Link>

      <div className="sidebar-spacer" />

      <div className="sidebar-user">
        <div className="sidebar-avatar">{initials}</div>
        <div className="sidebar-user-info">
          <span className="sidebar-user-name">{user?.fullName}</span>
          <span className="sidebar-user-email">{user?.email}</span>
        </div>
      </div>
      <button className="btn btn-ghost sidebar-logout" onClick={handleLogout}>
        Sign out
      </button>
    </aside>
  )
}
