// Page numbers to show: first, last, the current page and its neighbours.
function pageWindow(page, totalPages) {
  const wanted = new Set([1, totalPages, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => wanted.add(n));
  if (page >= totalPages - 2)
    [totalPages - 1, totalPages - 2, totalPages - 3].forEach((n) => wanted.add(n));
  return [...wanted].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
}

/**
 * `handlePageClick` keeps the `{ selected }` (zero-based) shape the pages
 * already use, so callers did not have to change.
 */
const Pagination = ({ handlePageClick, totalPages, page = 1, summary }) => {
  if (!totalPages || totalPages < 2) {
    return summary ? <div className="pager">{summary}</div> : null;
  }
  const go = (target) => handlePageClick({ selected: target - 1 });
  const pages = pageWindow(page, totalPages);

  return (
    <div className="pager">
      <span>{summary || `Page ${page} of ${totalPages}`}</span>
      <nav className="pager-buttons" aria-label="Pages">
        <button type="button" onClick={() => go(page - 1)} disabled={page <= 1}>
          Previous
        </button>
        {pages.map((number, index) => (
          <span key={number} style={{ display: "contents" }}>
            {index > 0 && number - pages[index - 1] > 1 && (
              <span className="pager-gap" aria-hidden="true">
                …
              </span>
            )}
            <button
              type="button"
              onClick={() => go(number)}
              aria-current={number === page ? "page" : undefined}
              aria-label={`Page ${number}`}
            >
              {number}
            </button>
          </span>
        ))}
        <button type="button" onClick={() => go(page + 1)} disabled={page >= totalPages}>
          Next
        </button>
      </nav>
    </div>
  );
};

export default Pagination;
