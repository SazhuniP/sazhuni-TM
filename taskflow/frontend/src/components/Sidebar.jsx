// Sidebar navigation component
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className={`sidebar ${isOpen ? "sidebar--open" : ""}`}>
      {/* Logo / Brand */}
      <div className="sidebar-brand">
        <span className="sidebar-brand-icon">✦</span>
        <span className="sidebar-brand-name">TaskFlow</span>
      </div>

      {/* User info */}
      <div className="sidebar-user">
        <div className="sidebar-user-avatar">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="sidebar-user-info">
          <p className="sidebar-user-name">{user?.name}</p>
          <p className="sidebar-user-role">{user?.role}</p>
        </div>
      </div>

      {/* Navigation links */}
      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "sidebar-link--active" : ""}`
          }
          onClick={onClose}
        >
          <span className="sidebar-link-icon">📊</span>
          Dashboard
        </NavLink>

        <NavLink
          to="/projects"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "sidebar-link--active" : ""}`
          }
          onClick={onClose}
        >
          <span className="sidebar-link-icon">📁</span>
          Projects
        </NavLink>

        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "sidebar-link--active" : ""}`
          }
          onClick={onClose}
        >
          <span className="sidebar-link-icon">✅</span>
          Tasks
        </NavLink>

        {/* Users page is only visible to admins */}
        {user?.role === "admin" && (
          <NavLink
            to="/users"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "sidebar-link--active" : ""}`
            }
            onClick={onClose}
          >
            <span className="sidebar-link-icon">👥</span>
            Users
          </NavLink>
        )}
      </nav>

      {/* Logout button at the bottom */}
      <div className="sidebar-footer">
        <button className="sidebar-logout" onClick={handleLogout}>
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
