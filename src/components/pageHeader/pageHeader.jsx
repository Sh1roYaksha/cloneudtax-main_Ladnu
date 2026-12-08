import Link from "next/link";

export default function PageHeader({ title, description, action, actionHref }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && actionHref && (
        <Link className="btn btn--ghost" href={actionHref}>
          {action}
        </Link>
      )}
    </header>
  );
}
