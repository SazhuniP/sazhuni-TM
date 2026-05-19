// Tasks page - list, create, and update tasks
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Modal from "../components/Modal";
import TaskCard from "../components/TaskCard";

function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter state
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    dueDate: "",
    assignedToId: "",
    projectId: "",
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch tasks always
      const tasksRes = await api.get("/api/tasks");
      setTasks(tasksRes.data);

      // Admins also need projects and users for the create task form
      if (user?.role === "admin") {
        const [projectsRes, usersRes] = await Promise.all([
          api.get("/api/projects"),
          api.get("/api/users"),
        ]);
        setProjects(projectsRes.data);
        setUsers(usersRes.data);
      }
    } catch (err) {
      setError("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  // Update task status (used by TaskCard)
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const response = await api.put(`/api/tasks/${taskId}`, { status: newStatus });
      // Update the task in local state without refetching
      setTasks(tasks.map((t) => (t.id === taskId ? response.data : t)));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.title.trim() || !formData.projectId) {
      return setFormError("Title and project are required.");
    }

    setSubmitting(true);
    try {
      const response = await api.post("/api/tasks", {
        ...formData,
        assignedToId: formData.assignedToId || null,
        dueDate: formData.dueDate || null,
      });
      setTasks([response.data, ...tasks]);
      setModalOpen(false);
      setFormData({ title: "", description: "", dueDate: "", assignedToId: "", projectId: "" });
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to create task.");
    } finally {
      setSubmitting(false);
    }
  };

  // Filter tasks by status
  const filteredTasks =
    statusFilter === "all"
      ? tasks
      : tasks.filter((t) => t.status === statusFilter);

  if (loading) return <div className="page-loading">Loading tasks...</div>;

  return (
    <div className="page">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Tasks</h2>
          <p className="page-subtitle">
            {user?.role === "admin" ? "Manage all tasks" : "Your assigned tasks"}
          </p>
        </div>
        {user?.role === "admin" && (
          <button className="btn btn--primary" onClick={() => setModalOpen(true)}>
            + New Task
          </button>
        )}
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      {/* Status filter tabs */}
      <div className="filter-tabs">
        {["all", "pending", "in_progress", "completed"].map((status) => (
          <button
            key={status}
            className={`filter-tab ${statusFilter === status ? "filter-tab--active" : ""}`}
            onClick={() => setStatusFilter(status)}
          >
            {status === "all"
              ? `All (${tasks.length})`
              : status === "in_progress"
              ? `In Progress (${tasks.filter((t) => t.status === "in_progress").length})`
              : `${status.charAt(0).toUpperCase() + status.slice(1)} (${tasks.filter((t) => t.status === status).length})`}
          </button>
        ))}
      </div>

      {/* Tasks grid */}
      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✅</div>
          <p>No tasks found.</p>
          {user?.role === "admin" && statusFilter === "all" && (
            <button className="btn btn--primary" onClick={() => setModalOpen(true)}>
              Create your first task
            </button>
          )}
        </div>
      ) : (
        <div className="tasks-grid">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onStatusChange={handleStatusChange}
              isAdmin={user?.role === "admin"}
            />
          ))}
        </div>
      )}

      {/* Create Task Modal (admin only) */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setFormError("");
        }}
        title="Create New Task"
      >
        {formError && <div className="alert alert--error">{formError}</div>}
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label">Task Title *</label>
            <input
              type="text"
              name="title"
              className="form-input"
              placeholder="e.g. Design homepage mockup"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-input form-textarea"
              placeholder="Task details..."
              value={formData.description}
              onChange={handleChange}
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Project *</label>
              <select
                name="projectId"
                className="form-input"
                value={formData.projectId}
                onChange={handleChange}
                required
              >
                <option value="">Select project</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Assign To</label>
              <select
                name="assignedToId"
                className="form-input"
                value={formData.assignedToId}
                onChange={handleChange}
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Due Date</label>
            <input
              type="date"
              name="dueDate"
              className="form-input"
              value={formData.dueDate}
              onChange={handleChange}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default TasksPage;
