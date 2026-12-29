import React, { useEffect, useState } from 'react';
import Modal from '../Modal.jsx';

/**
 * Reusable accessible confirmation and text-prompt dialog built on Modal.
 * Replaces native browser window.confirm() and window.prompt() calls.
 */
function ActionDialogModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  mode = 'confirm',
  inputLabel = 'Details',
  inputPlaceholder = '',
  initialValue = '',
  required = false,
  requiredMessage = 'This field is required.',
  busy = false,
}) {
  const [value, setValue] = useState(initialValue);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setValue(initialValue || '');
      setValidationError('');
    }
  }, [isOpen, initialValue]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (mode === 'prompt') {
      const trimmed = value.trim();
      if (required && !trimmed) {
        setValidationError(requiredMessage);
        return;
      }
      await onConfirm?.(trimmed);
      return;
    }
    await onConfirm?.();
  };

  return (
    <Modal isOpen={isOpen} onClose={busy ? () => {} : onClose} title={title}>
      <form onSubmit={handleSubmit} className="action-dialog-form">
        {message && <p className="action-dialog-message">{message}</p>}

        {mode === 'prompt' && (
          <div className="form-field">
            <label className="form-label" htmlFor="action-dialog-input">
              {inputLabel}
            </label>
            <input
              id="action-dialog-input"
              type="text"
              className="form-input"
              placeholder={inputPlaceholder}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (validationError) setValidationError('');
              }}
              autoFocus
              disabled={busy}
            />
            {validationError && (
              <p className="form-error" role="alert">
                {validationError}
              </p>
            )}
          </div>
        )}

        <div className="action-dialog-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            disabled={busy}
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            className={`btn btn-sm ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
            disabled={busy}
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ActionDialogModal;
