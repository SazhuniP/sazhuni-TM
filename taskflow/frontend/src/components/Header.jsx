// Top header bar component
import React from "react";
import { useLocation } from "react-router-dom";

// Map route paths to page titles
const pageTitles = {
  "/dashboard": "Dashboard",
  "/projects": "Projects",
  "/tasks": "Tasks",
  "/users": "Users",
};

function Header({ onMenuClick }) {
  const location = useLocation();
  const title = pageTitles[location.pathname] || "TaskFlow";

  return (
    <header className="header">
      {/* Hamburger menu button - only visible on mobile */}
      <button className="header-menu-btn" onClick={onMenuClick} aria-label="Open menu">
        ☰
      </button>

      <h1 className="header-title">{title}</h1>

      <div className="header-right">
        <span className="header-badge">TaskFlow</span>
      </div>
    </header>
  );
}

export default Header;
