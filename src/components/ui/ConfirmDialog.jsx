import Modal from './Modal';
import Spinner from './Spinner';

export default function ConfirmDialog({
  open, onClose, onConfirm, title, message, confirmLabel = 'Delete', loading = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="leading-relaxed font-medium text-soft">{message}</p>
      <div className="mt-7 flex justify-end gap-2.5">
        <button type="button" className="btn-plain" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn-primary" onClick={onConfirm} disabled={loading}>
          {loading && <Spinner />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
