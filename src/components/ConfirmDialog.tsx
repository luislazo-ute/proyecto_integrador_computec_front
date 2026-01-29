import React from 'react';
type Props = {
    open: boolean;
    title?: string;
    message: React.ReactNode;
    confirmText?: string;
    cancelText?: string;
    confirmKind?: 'primary' | 'danger';
    busy?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
};
export default function ConfirmDialog({ open, title = 'Confirmar', message, confirmText = 'Confirmar', cancelText = 'Cancelar', confirmKind = 'primary', busy = false, onConfirm, onCancel, }: Props) {
    if (!open)
        return null;
    return (<>
      <div className="modal-backdrop show"/>
      <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true">
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" aria-label="Close" onClick={onCancel} disabled={busy}/>
            </div>
            <div className="modal-body">{message}</div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={busy}>
                {cancelText}
              </button>
              <button type="button" className={`btn btn-${confirmKind}`} onClick={onConfirm} disabled={busy}>
                {busy ? 'Procesando…' : confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>);
}
