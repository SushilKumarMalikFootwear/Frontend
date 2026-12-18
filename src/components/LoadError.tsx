"use client";

// A failed load: the reason, and a way to try again without reloading the page.
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="notice load-error" role="status">
      <span>{message}</span>
      <button type="button" className="btn" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
