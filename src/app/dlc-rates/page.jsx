"use client";
import React, { useMemo, useState } from "react";
import DlcFilters from "@/components/dlcFilters/dlcFilters";
import Pagination from "@/components/pagination/pagination";
import PageHeader from "@/components/pageHeader/pageHeader";
import tableData from "@board/dlc_rates.json";

const ITEMS_PER_PAGE = 10;

const GROUPS = [
  ["Residential", "residential"],
  ["Institutional", "institutional"],
  ["Commercial", "commercial"],
  ["Industry", "industry"],
];

const rate = (value) =>
  value === null || value === undefined || value === ""
    ? "–"
    : Number.isFinite(Number(value))
    ? Number(value).toLocaleString("en-IN")
    : value;

function DlcRates() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({ year: "", colony_name: "" });

  const filteredData = useMemo(() => {
    const colony = filters.colony_name.trim().toLowerCase();
    return tableData.filter(
      (item) =>
        (!filters.year || String(item.year) === String(filters.year)) &&
        (!colony || item.colony_name.toLowerCase().includes(colony))
    );
  }, [filters]);

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const firstIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedData = filteredData.slice(firstIndex, firstIndex + ITEMS_PER_PAGE);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  return (
    <main className="page">
      <PageHeader
        title="DLC rates"
        description="District Level Committee land rates by colony and financial year, in rupees per square metre. Property tax is worked out from these."
        action="Search properties"
        actionHref="/property-search-and-pay-tax"
      />

      <DlcFilters onFilterChange={handleFilterChange} filterOptions={{ filters }} />

      <section className="panel results" aria-label="DLC rates">
        {filteredData.length === 0 ? (
          <div className="empty-state">
            <strong>No colony matches</strong>
            <span>Try a shorter part of the name, or clear the year.</span>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table dlc-table">
              <thead>
                <tr>
                  <th rowSpan={2}>Colony</th>
                  <th rowSpan={2}>Year</th>
                  {GROUPS.map(([label]) => (
                    <th key={label} colSpan={2} className="dlc-group">
                      {label}
                    </th>
                  ))}
                </tr>
                <tr>
                  {GROUPS.map(([label]) => (
                    <React.Fragment key={label}>
                      <th className="is-number">Exterior</th>
                      <th className="is-number">Interior</th>
                    </React.Fragment>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((item) => (
                  <tr key={`${item.colony_name}-${item.year}`}>
                    <td className="colony">{item.colony_name}</td>
                    <td className="year">{item.year}</td>
                    {GROUPS.map(([label, key]) => (
                      <React.Fragment key={label}>
                        <td className="is-number">{rate(item[`${key}_exterior`])}</td>
                        <td className="is-number">{rate(item[`${key}_interior`])}</td>
                      </React.Fragment>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredData.length > 0 && (
          <Pagination
            handlePageClick={({ selected }) => setCurrentPage(selected + 1)}
            page={currentPage}
            totalPages={totalPages}
            summary={`Showing ${firstIndex + 1}–${firstIndex + paginatedData.length} of ${filteredData.length}`}
          />
        )}
      </section>
    </main>
  );
}

export default DlcRates;
