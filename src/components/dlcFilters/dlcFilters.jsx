import React, { useMemo } from "react";
import tableData from "@board/dlc_rates.json";

function DlcFilters({ onFilterChange, filterOptions }) {
  const { filters } = filterOptions;

  const colonies = useMemo(
    () => Array.from(new Set(tableData.map((item) => item.colony_name))).sort(),
    []
  );
  const years = useMemo(
    () => Array.from(new Set(tableData.map((item) => item.year))).sort().reverse(),
    []
  );

  return (
    <form className="panel dlc-filters" onSubmit={(event) => event.preventDefault()} role="search">
      <div className="field">
        <label htmlFor="dlc-colony">Colony</label>
        {/* A text box with suggestions: type part of a name to narrow the list. */}
        <input
          id="dlc-colony"
          className="input"
          list="dlc-colony-list"
          placeholder="Type a colony name"
          autoComplete="off"
          value={filters.colony_name}
          onChange={(event) => onFilterChange({ ...filters, colony_name: event.target.value })}
        />
        <datalist id="dlc-colony-list">
          {colonies.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      </div>

      <div className="field">
        <label htmlFor="dlc-year">Financial year</label>
        <select
          id="dlc-year"
          className="select"
          value={filters.year}
          onChange={(event) => onFilterChange({ ...filters, year: event.target.value })}
        >
          <option value="">All years</option>
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="btn btn--ghost"
        onClick={() => onFilterChange({ colony_name: "", year: "" })}
        disabled={!filters.colony_name && !filters.year}
      >
        Clear
      </button>
    </form>
  );
}

export default DlcFilters;
