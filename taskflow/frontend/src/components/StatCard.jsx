// StatCard - a dashboard summary card showing a number and label
import React from "react";

function StatCard({ title, value, icon, colorClass }) {
  return (
    <div className={`stat-card ${colorClass || ""}`}>
      <div className="stat-card-icon">{icon}</div>
      <div className="stat-card-body">
        <p className="stat-card-value">{value}</p>
        <p className="stat-card-title">{title}</p>
      </div>
    </div>
  );
}

export default StatCard;
