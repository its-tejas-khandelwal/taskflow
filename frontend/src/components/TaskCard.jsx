import React from 'react'

const PRIORITY_COLOR = {
  LOW: 'var(--accent-2)',
  MEDIUM: 'var(--accent)',
  HIGH: 'var(--danger)',
}

export default function TaskCard({ task, onDragStart, onClick }) {
  const overdue = task.dueDate && new Date(task.dueDate) < new Date(new Date().toDateString()) && task.status !== 'DONE'

  return (
    <div
      className="task-card"
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onClick={() => onClick(task)}
      style={{ '--priority-color': PRIORITY_COLOR[task.priority] }}
    >
      <div className="task-card-priority" />
      <h4>{task.title}</h4>
      {task.description && <p className="task-card-desc">{task.description}</p>}
      <div className="task-card-footer">
        {task.dueDate && (
          <span className={`task-card-due ${overdue ? 'task-card-overdue' : ''}`}>
            {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </span>
        )}
        {task.assignee && (
          <span className="task-card-avatar" title={task.assignee.fullName}>
            {task.assignee.fullName.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
          </span>
        )}
      </div>
    </div>
  )
}
