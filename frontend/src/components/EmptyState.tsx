export function EmptyState() {
  return (
    <div className="empty-state" role="status">
      <p className="empty-state-message">No tasks yet</p>
      <p className="empty-state-guidance">
        Create your first task using the form above to start tracking your daily
        activities.
      </p>
    </div>
  );
}
