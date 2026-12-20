import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../GlowIcon.jsx';
import './BeginnerUI.css';

function EmptyState({ icon = 'sparkle', title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="ui-empty-state" role="status">
      <div className="ui-empty-state-icon" aria-hidden="true">
        <Icon name={icon} size={22} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary btn-sm">
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionTo && onAction && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
