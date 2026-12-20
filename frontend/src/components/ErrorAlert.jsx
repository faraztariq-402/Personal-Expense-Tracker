'use client';

import { AlertCircle } from 'lucide-react';

export function ErrorAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="form-alert form-alert-error" role="alert" aria-live="assertive">
      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
      <span style={{ flex: 1 }}>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          style={{
            color: 'inherit',
            fontSize: '1.1rem',
            lineHeight: 1,
            padding: '0 2px',
            opacity: 0.75
          }}
        >
          &times;
        </button>
      )}
    </div>
  );
}
