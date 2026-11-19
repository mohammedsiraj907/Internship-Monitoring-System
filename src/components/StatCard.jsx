import React from 'react';

const StatCard = ({ icon: Icon, label, value, color, trend }) => {
  const isComponent = typeof Icon === 'function' || (Icon && typeof Icon === 'object');

  return (
    <div className="stat-card">
      <div className="stat-card-header">
        <div className="stat-card-icon" style={{ background: `${color}08`, color: color }}>
          {isComponent ? <Icon size={22} /> : <span>{Icon}</span>}
        </div>
        {trend && (
          <span className={`stat-trend ${trend > 0 ? 'up' : 'down'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="stat-card-body">
        <h3 className="stat-value">{value}</h3>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  );
};

export default StatCard;
