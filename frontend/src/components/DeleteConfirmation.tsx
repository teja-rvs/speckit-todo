interface DeleteConfirmationProps {
  taskTitle: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmation({
  taskTitle,
  onConfirm,
  onCancel,
}: DeleteConfirmationProps) {
  return (
    <div
      className="delete-confirmation"
      role="alertdialog"
      aria-label="Confirm deletion"
      aria-describedby="delete-confirmation-message"
    >
      <p id="delete-confirmation-message" className="delete-confirmation-message">
        Are you sure you want to delete &quot;{taskTitle}&quot;?
      </p>
      <div className="delete-confirmation-actions">
        <button
          onClick={onConfirm}
          className="delete-confirmation-btn delete-confirmation-btn-confirm"
          aria-label="Confirm delete"
        >
          Delete
        </button>
        <button
          onClick={onCancel}
          className="delete-confirmation-btn delete-confirmation-btn-cancel"
          aria-label="Cancel delete"
          autoFocus
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
