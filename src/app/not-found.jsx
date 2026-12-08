import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="page">
      <div className="not-found">
        <h1>This page is not on the register.</h1>
        <p>
          The address may be mistyped, or the page may have moved. Search for a
          property or go back to the home page.
        </p>
        <div className="not-found-actions">
          <Link className="btn" href="/property-search-and-pay-tax">
            Search properties
          </Link>
          <Link className="btn btn--ghost" href="/home">
            Go to home
          </Link>
        </div>
      </div>
    </main>
  );
}
