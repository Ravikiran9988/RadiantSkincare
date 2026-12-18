import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './GlowIcon.jsx';

/**
 * Accessible modal dialog built on the shared .modal-* design system classes.
 * Closes on Escape and backdrop click, moves focus to the close button on open
 * and restores focus to the previously focused element on close.
 */
const Modal = ({ isOpen, onClose, title, children, closeLabel = 'Close dialog' }) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    const closeButton = document.querySelector('[data-modal-close]');
    if (closeButton) closeButton.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label={closeLabel}
          data-modal-close
        >
          <Icon name="close" size={18} />
        </button>
        {title && (
          <div className="modal-header">
            <h2 className="modal-title">{title}</h2>
          </div>
        )}
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
