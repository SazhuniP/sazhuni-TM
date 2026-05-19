// Projects page - list and create projects
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import Modal from "../components/Modal";

function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Fetch projects on mount
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get("/api/projects");
      setProjects(response.data);
    } catch (err) {
      setError("Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.title.trim()) {
      return setFormError("Project title is required.");
    }

    setSubmitting(true);
    try {
      const response = await api.post("/api/projects", formData);
      setProjects([response.data, ...projects]); // add new project to top of list
      setModalOpen(false);
      setFormData({ title: "", description: "" });
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to create project.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-loading">Loading projects...</div>;

  return (
    <div className="page">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Projects</h2>
          <p className="page-subtitle">
            {user?.role === "admin"
              ? "Manage all your team projects"
              : "Projects you're working on"}
          </p>
        </div>
        {/* Only admins can create projects */}
        {user?.role === "admin" && (
          <button
            className="btn btn--primary"
            onClick={() => setModalOpen(true)}
          >
            + New Project
          </button>
        )}
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      {/* Projects grid */}
      {projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📁</div>
          <p>No projects yet.</p>
          {user?.role === "admin" && (
            <button
              className="btn btn--primary"
              onClick={() => setModalOpen(true)}
            >
              Create your first project
            </button>
          )}
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => {
            const totalTasks = project.tasks?.length || 0;
            const completedTasks =
              project.tasks?.filter((t) => t.status === "completed").length || 0;
            const progress =
              totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

            return (
              <div key={project.id} className="project-card">
                <div className="project-card-header">
                  <h3 className="project-card-title">{project.title}</h3>
                  <span className="project-card-tasks">{totalTasks} tasks</span>
                </div>

                {project.description && (
                  <p className="project-card-desc">{project.description}</p>
                )}

                {/* Progress bar */}
                <div className="project-progress">
                  <div className="project-progress-bar">
                    <div
                      className="project-progress-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="project-progress-label">
                    {completedTasks}/{totalTasks} completed
                  </span>
                </div>

                <div className="project-card-footer">
                  <span className="project-card-creator">
                    Created by {project.createdBy?.name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setFormError("");
          setFormData({ title: "", description: "" });
        }}
        title="Create New Project"
      >
        {formError && <div className="alert alert--error">{formError}</div>}
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label className="form-label">Project Title *</label>
            <input
              type="text"
              name="title"
              className="form-input"
              placeholder="e.g. Website Redesign"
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
              placeholder="What is this project about?"
              value={formData.description}
              onChange={handleChange}
              rows={3}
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
              {submitting ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default ProjectsPage;
