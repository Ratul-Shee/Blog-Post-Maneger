import React from 'react';

function ConfirmModal({ isOpen, title, message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop-simple"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal-box-simple">
        <div className="d-flex align-items-start gap-3 mb-3">
          <div className="confirm-icon-danger flex-shrink-0">
            <i className="bi bi-trash3"></i>
          </div>
          <div>
            <h5 id="confirm-modal-title" className="fw-bold text-dark mb-1">
              {title}
            </h5>
            <p className="text-muted small mb-0">{message}</p>
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 pt-2">
          <button type="button" className="btn-secondary-simple" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn-danger-simple" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
