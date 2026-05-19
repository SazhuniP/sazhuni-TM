// Dashboard page - task insights, filters, and theme controls
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import StatCard from "../components/StatCard";

const themes = [
  { id: "ocean", label: "Ocean" },
  { id: "mint", label: "Mint" },
  { id: "sunset", label: "Sunset" },
  { id: "midnight", label: "Midnight" },
];

const statusLabels = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
};

function formatDate(dateValue) {
  if (!dateValue) return "No date";
  return new Date(dateValue).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getDaysUntil(dateValue) {
  if (!dateValue) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(dateValue);
  dueDate.setHours(0, 0, 0, 0);
  return Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
}

function getStatusBadge(status) {
  if (status === "completed") return "completed";
  if (status === "in_progress") return "progress";
  return "pending";
}

function DashboardPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [theme, setTheme] = useState(
    () => localStorage.getItem("taskflow-theme") || "ocean"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("taskflow-theme", theme);
  }, [theme]);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await api.get("/api/tasks");
        setTasks(response.data);
      } catch (err) {
        setError("Failed to load tasks.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const dashboardData = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "completed").length;
    const pendingTasks = tasks.filter((t) => t.status === "pending").length;
    const inProgressTasks = tasks.filter((t) => t.status === "in_progress").length;
    const overdueTasks = tasks.filter((t) => {
      const daysUntil = getDaysUntil(t.dueDate);
      return daysUntil !== null && daysUntil < 0 && t.status !== "completed";
    }).length;

    const completionRate = totalTasks
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

    const dueSoonTasks = tasks
      .filter((task) => {
        const daysUntil = getDaysUntil(task.dueDate);
        return (
          daysUntil !== null &&
          daysUntil >= 0 &&
          daysUntil <= 7 &&
          task.status !== "completed"
        );
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    const focusTasks = tasks
      .filter((task) => task.status !== "completed")
      .sort((a, b) => {
        const aDays = getDaysUntil(a.dueDate);
        const bDays = getDaysUntil(b.dueDate);
        if (aDays === null) return 1;
        if (bDays === null) return -1;
        return aDays - bDays;
      })
      .slice(0, 5);

    const projectMap = new Map();
    tasks.forEach((task) => {
      const projectName = task.project?.title || "No project";
      const current = projectMap.get(projectName) || {
        name: projectName,
        total: 0,
        completed: 0,
      };
      current.total += 1;
      if (task.status === "completed") current.completed += 1;
      projectMap.set(projectName, current);
    });

    const projectProgress = Array.from(projectMap.values())
      .map((project) => ({
        ...project,
        percent: project.total
          ? Math.round((project.completed / project.total) * 100)
          : 0,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 4);

    const workloadMap = new Map();
    tasks.forEach((task) => {
      const assignee = task.assignedTo?.name || "Unassigned";
      const current = workloadMap.get(assignee) || { name: assignee, total: 0 };
      current.total += 1;
      workloadMap.set(assignee, current);
    });

    const workload = Array.from(workloadMap.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      overdueTasks,
      completionRate,
      dueSoonTasks,
      focusTasks,
      projectProgress,
      workload,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;
      const matchesSearch =
        !normalizedSearch ||
        task.title.toLowerCase().includes(normalizedSearch) ||
        task.project?.title?.toLowerCase().includes(normalizedSearch) ||
        task.assignedTo?.name?.toLowerCase().includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [searchTerm, statusFilter, tasks]);

  if (loading) return <div className="page-loading">Loading dashboard...</div>;
  if (error) return <div className="alert alert--error">{error}</div>;

  return (
    <div className="page dashboard-page">
      <section className="dashboard-hero">
        <div>
          <p className="dashboard-kicker">
            {user?.role === "admin" ? "Team command center" : "My work center"}
          </p>
          <h2 className="dashboard-title">Welcome back, {user?.name}</h2>
          <p className="dashboard-subtitle">
            Track momentum, spot urgent work, and keep the week moving.
          </p>
        </div>

        <div className="theme-picker" aria-label="Theme picker">
          {themes.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`theme-chip theme-chip--${item.id} ${
                theme === item.id ? "theme-chip--active" : ""
              }`}
              onClick={() => setTheme(item.id)}
            >
              <span className="theme-chip-swatch" />
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <div className="stats-grid stats-grid--dashboard">
        <StatCard
          title="Total Tasks"
          value={dashboardData.totalTasks}
          icon="T"
          colorClass="stat-card--blue"
        />
        <StatCard
          title="Completed"
          value={dashboardData.completedTasks}
          icon="C"
          colorClass="stat-card--green"
        />
        <StatCard
          title="In Progress"
          value={dashboardData.inProgressTasks}
          icon="P"
          colorClass="stat-card--yellow"
        />
        <StatCard
          title="Pending"
          value={dashboardData.pendingTasks}
          icon="N"
          colorClass="stat-card--purple"
        />
        <StatCard
          title="Overdue"
          value={dashboardData.overdueTasks}
          icon="!"
          colorClass="stat-card--red"
        />
      </div>

      <section className="dashboard-insights">
        <div className="dashboard-panel dashboard-progress-panel">
          <div className="dashboard-panel-header">
            <div>
              <h3 className="section-title">Completion Pulse</h3>
              <p className="section-subtitle">Finished work across visible tasks</p>
            </div>
            <span className="dashboard-rate">{dashboardData.completionRate}%</span>
          </div>
          <div
            className="progress-ring"
            style={{
              background: `conic-gradient(var(--color-primary) ${dashboardData.completionRate}%, var(--color-border) 0)`,
            }}
          >
            <div className="progress-ring-inner">
              <strong>{dashboardData.completionRate}%</strong>
              <span>done</span>
            </div>
          </div>
          <div className="progress-summary">
            <span>{dashboardData.completedTasks} complete</span>
            <span>{dashboardData.totalTasks - dashboardData.completedTasks} left</span>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h3 className="section-title">Due This Week</h3>
              <p className="section-subtitle">Upcoming unfinished work</p>
            </div>
            <span className="panel-count">{dashboardData.dueSoonTasks.length}</span>
          </div>
          <div className="mini-list">
            {dashboardData.dueSoonTasks.slice(0, 5).map((task) => (
              <div className="mini-list-item" key={task.id}>
                <div>
                  <p className="mini-list-title">{task.title}</p>
                  <p className="mini-list-meta">{task.project?.title || "No project"}</p>
                </div>
                <span className="mini-list-date">{formatDate(task.dueDate)}</span>
              </div>
            ))}
            {dashboardData.dueSoonTasks.length === 0 && (
              <p className="panel-empty">Nothing due in the next 7 days.</p>
            )}
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h3 className="section-title">Project Progress</h3>
              <p className="section-subtitle">Top active project groups</p>
            </div>
          </div>
          <div className="project-metrics">
            {dashboardData.projectProgress.map((project) => (
              <div className="project-metric" key={project.name}>
                <div className="project-metric-top">
                  <span>{project.name}</span>
                  <strong>{project.percent}%</strong>
                </div>
                <div className="project-progress-bar">
                  <div
                    className="project-progress-fill"
                    style={{ width: `${project.percent}%` }}
                  />
                </div>
              </div>
            ))}
            {dashboardData.projectProgress.length === 0 && (
              <p className="panel-empty">Projects will appear once tasks exist.</p>
            )}
          </div>
        </div>
      </section>

      <section className="dashboard-main-grid">
        <div className="dashboard-section dashboard-section--wide">
          <div className="dashboard-panel-header dashboard-panel-header--wrap">
            <div>
              <h3 className="section-title">Smart Task View</h3>
              <p className="section-subtitle">Search by task, project, or assignee</p>
            </div>
            <div className="dashboard-tools">
              <input
                className="dashboard-search"
                type="search"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
              <select
                className="dashboard-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks match your filters.</p>
            </div>
          ) : (
            <div className="table-wrapper dashboard-table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Project</th>
                    <th>Status</th>
                    {user?.role === "admin" && <th>Assigned To</th>}
                    <th>Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.slice(0, 12).map((task) => (
                    <tr key={task.id}>
                      <td>{task.title}</td>
                      <td>{task.project?.title || "No project"}</td>
                      <td>
                        <span className={`badge badge--${getStatusBadge(task.status)}`}>
                          {statusLabels[task.status] || task.status}
                        </span>
                      </td>
                      {user?.role === "admin" && (
                        <td>{task.assignedTo?.name || "Unassigned"}</td>
                      )}
                      <td>{formatDate(task.dueDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="dashboard-side-stack">
          <div className="dashboard-panel">
            <div className="dashboard-panel-header">
              <div>
                <h3 className="section-title">Focus Next</h3>
                <p className="section-subtitle">Closest unfinished tasks</p>
              </div>
            </div>
            <div className="focus-list">
              {dashboardData.focusTasks.map((task) => {
                const daysUntil = getDaysUntil(task.dueDate);
                return (
                  <Link to="/tasks" className="focus-item" key={task.id}>
                    <span className="focus-dot" />
                    <div>
                      <p className="focus-title">{task.title}</p>
                      <p className="focus-meta">
                        {daysUntil === null
                          ? "No due date"
                          : daysUntil < 0
                          ? `${Math.abs(daysUntil)} days overdue`
                          : daysUntil === 0
                          ? "Due today"
                          : `Due in ${daysUntil} days`}
                      </p>
                    </div>
                  </Link>
                );
              })}
              {dashboardData.focusTasks.length === 0 && (
                <p className="panel-empty">All clear. Completed tasks are out of the way.</p>
              )}
            </div>
          </div>

          {user?.role === "admin" && (
            <div className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <h3 className="section-title">Workload</h3>
                  <p className="section-subtitle">Tasks per teammate</p>
                </div>
              </div>
              <div className="workload-list">
                {dashboardData.workload.map((person) => (
                  <div className="workload-item" key={person.name}>
                    <span>{person.name}</span>
                    <strong>{person.total}</strong>
                  </div>
                ))}
                {dashboardData.workload.length === 0 && (
                  <p className="panel-empty">No assignments yet.</p>
                )}
              </div>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}

export default DashboardPage;
