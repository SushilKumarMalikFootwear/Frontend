import type { ReactNode } from "react";

const ICONS = {
  bag: "M6 8h12l-1 12H7L6 8zM9 8a3 3 0 0 1 6 0",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
} as const;

/**
 * A page with nothing in it yet (empty cart, logged out): an icon, one line on what
 * to do next, and the actions. `children` goes under the actions, e.g. a short list.
 */
export function EmptyState({
  icon,
  title,
  text,
  actions,
  children,
}: {
  icon: keyof typeof ICONS;
  title: string;
  text: string;
  actions: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="30"
          height="30"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={ICONS[icon]} />
        </svg>
      </span>
      <h1>{title}</h1>
      <p className="muted">{text}</p>
      <div className="empty-actions">{actions}</div>
      {children}
    </div>
  );
}
