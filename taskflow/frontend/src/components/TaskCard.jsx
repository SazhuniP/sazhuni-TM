// TaskCard - displays a single task with its details and status badge
import React from "react";

// Map status values to display labels and CSS classes
const statusConfig = {
  pending: { label: "Pending", className: "badge--pending" },
  in_progress: { label: "In Progress", className: "badge--progress" },
  completed: { label: "Completed", className: "badge--completed" },
};

function TaskCard({ task, onStatusChange, isAdmin }) {
  const status = statusConfig[task.status] || statusConfig.pending;

  // Check if the task is overdue (due date is in the past and not completed)
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "completed";

  const handleStatusChange = (e) => {
    onStatusChange(task.id, e.target.value);
  };

  return (
    <div className={`task-card ${isOverdue ? "task-card--overdue" : ""}`}>
      <div className="task-card-header">
        <h3 className="task-card-title">{task.title}</h3>
        <span className={`badge ${status.className}`}>{status.label}</span>
      </div>

      {task.description && (
        <p className="task-card-desc">{task.description}</p>
      )}

      <div className="task-card-meta">
        <span className="task-card-project">📁 {task.project?.title}</span>
        {task.assignedTo && (
          <span className="task-card-assignee">👤 {task.assignedTo.name}</span>
        )}
        {task.dueDate && (
          <span className={`task-card-due ${isOverdue ? "task-card-due--overdue" : ""}`}>
            📅 {new Date(task.dueDate).toLocaleDateString()}
            {isOverdue && " (Overdue)"}
          </span>
        )}
      </div>

      {/* Status dropdown - available to both admins and members */}
      <div className="task-card-actions">
        <select
          className="task-status-select"
          value={task.status}
          onChange={handleStatusChange}
        >
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>
    </div>
  );
}

export default TaskCard;
