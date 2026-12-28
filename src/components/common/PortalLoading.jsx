export default function PortalLoading({ error, onRetry, onExit }) {
  return (
    <div role="status" style={{ padding: 48, textAlign: "center" }}>
      <p>{error || "Loading your data..."}</p>
      {error && (
        <p>
          <button type="button" onClick={onRetry}>Retry</button>{" "}
          <button type="button" onClick={onExit}>Sign out</button>
        </p>
      )}
    </div>
  );
}
