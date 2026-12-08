"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import SearchForm from "@/components/search-form/search-form";
import Pagination from "@/components/pagination/pagination";
import PageHeader from "@/components/pageHeader/pageHeader";
import Icon from "@/components/icon/icon";
import { loadDataset, findPropertyByUid } from "@/lib/staticData";
import { categoryKey, formatRupees, hasValue } from "@/utils/format";

const LIMIT = 10;

// Search field -> how it is compared with the register.
const FILTERS = {
  property_uid_service_no: "contains",
  owner_name: "contains",
  owner_mobile_no: "contains",
  assigned_house_number: "contains",
  colony: "contains",
  address_landmark: "contains",
  property_category: "equals",
  ward: "ward",
};

const wardNumber = (value) => String(value ?? "").replace(/\D+/g, "").replace(/^0+/, "");

function Page() {
  const router = useRouter();
  const { searchKeyword, setSearchKeyword } = useAuth();

  const [allProperties, setAllProperties] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    loadDataset("properties")
      .then((data) => active && setAllProperties(data))
      .catch((err) => {
        console.error("Failed to load properties:", err);
        if (active) setLoadFailed(true);
      })
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const activeFilters = useMemo(
    () =>
      Object.entries(searchKeyword || {})
        .filter(([key]) => FILTERS[key])
        .map(([key, value]) => [key, (value ?? "").toString().trim().toLowerCase()])
        .filter(([, value]) => value),
    [searchKeyword]
  );

  const filteredProperties = useMemo(
    () =>
      allProperties.filter((item) =>
        activeFilters.every(([key, wanted]) => {
          const actual = (item[key] ?? "").toString().trim().toLowerCase();
          if (FILTERS[key] === "equals") return actual === wanted;
          if (FILTERS[key] === "ward") return wardNumber(actual) === wardNumber(wanted);
          return actual.includes(wanted);
        })
      ),
    [allProperties, activeFilters]
  );

  const wards = useMemo(
    () =>
      [...new Set(allProperties.map((item) => wardNumber(item.ward)).filter(Boolean))].sort(
        (a, b) => Number(a) - Number(b)
      ),
    [allProperties]
  );

  const formValues = useMemo(
    () => ({
      serviceNo: searchKeyword?.property_uid_service_no || "",
      accountHolder: searchKeyword?.owner_name || "",
      mobileNumber: searchKeyword?.owner_mobile_no || "",
      addressHouseNumber: searchKeyword?.assigned_house_number || "",
      wardNo: wardNumber(searchKeyword?.ward),
      colony: searchKeyword?.colony || "",
      propertyCategory: searchKeyword?.property_category || "",
      landmark: searchKeyword?.address_landmark || "",
    }),
    [searchKeyword]
  );

  const sendKeywords = async (body) => {
    // A complete UID goes straight to its record.
    const exact = await findPropertyByUid(body.serviceNo).catch(() => null);
    if (exact) {
      router.push(`/property/${encodeURIComponent(exact.property_uid_service_no)}`);
      return;
    }

    setPage(1);
    setSearchKeyword({
      property_uid_service_no: body.serviceNo,
      owner_name: body.accountHolder,
      owner_mobile_no: body.mobileNumber,
      assigned_house_number: body.addressHouseNumber,
      ward: body.wardNo,
      colony: body.colony,
      property_category: body.propertyCategory,
      address_landmark: body.landmark,
    });
  };

  const totalPages = Math.ceil(filteredProperties.length / LIMIT);
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const firstIndex = (currentPage - 1) * LIMIT;
  const paginatedProperties = filteredProperties.slice(firstIndex, firstIndex + LIMIT);
  const count = filteredProperties.length;

  return (
    <main className="page">
      <PageHeader
        title="Search the property register"
        description="Fill in any detail you know. Open a record to see its dues and download the tax bill."
        action="Search on the map"
        actionHref="/gis-map-view"
      />

      <SearchForm
        sendKeywords={sendKeywords}
        initialValues={formValues}
        wards={wards}
        isLoading={isLoading}
      />

      <section className="panel results" aria-label="Search results">
        <div className="panel-head">
          <h2>{activeFilters.length ? "Matching properties" : "All properties"}</h2>
          {!isLoading && !loadFailed && (
            <span className="results-count">
              {count.toLocaleString("en-IN")} {count === 1 ? "record" : "records"}
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="empty-state">
            <span className="spinner" aria-hidden="true" />
            <span>Loading the property register…</span>
          </div>
        ) : loadFailed ? (
          <div className="empty-state">
            <strong>The register did not load</strong>
            <span>Check your connection, then reload this page.</span>
          </div>
        ) : count === 0 ? (
          <div className="empty-state">
            <strong>No property matches these details</strong>
            <span>Remove a filter or check the spelling, then search again.</span>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table stack-table results-table">
              <thead>
                <tr>
                  <th>Property UID</th>
                  <th>Owner or occupier</th>
                  <th>Address</th>
                  <th>Category</th>
                  <th className="is-number">Plot area</th>
                  <th className="is-number">Amount due</th>
                  <th aria-hidden="true" />
                </tr>
              </thead>
              <tbody>
                {paginatedProperties.map((item) => {
                  const due = Number(item.total_amount_due);
                  return (
                    <tr key={item.property_uid_service_no}>
                      <td className="uid">
                        <Link href={`/property/${encodeURIComponent(item.property_uid_service_no)}`}>
                          {item.property_uid_service_no}
                        </Link>
                      </td>
                      <td className="owner" data-label="Owner">
                        {item.owner_name}
                      </td>
                      <td className="address" data-label="Address">
                        {item.address_line_2}
                      </td>
                      <td data-label="Category">
                        <span className="chip chip--plain" data-cat={categoryKey(item.property_category)}>
                          <span className="cat-dot" />
                          {item.property_category || "Other"}
                        </span>
                      </td>
                      <td className="is-number" data-label="Plot area">
                        {hasValue(item.plot_area_in_sqyd) ? `${item.plot_area_in_sqyd} sq yd` : "–"}
                      </td>
                      <td className="is-number" data-label="Amount due">
                        <span className={`due ${due > 0 ? "is-owed" : "is-clear"}`}>
                          {formatRupees(item.total_amount_due)}
                        </span>
                      </td>
                      <td className="go" aria-hidden="true">
                        <Icon name="chevron" size={18} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {count > 0 && (
          <Pagination
            handlePageClick={({ selected }) => setPage(selected + 1)}
            page={currentPage}
            totalPages={totalPages}
            summary={`Showing ${firstIndex + 1}–${firstIndex + paginatedProperties.length} of ${count.toLocaleString("en-IN")}`}
          />
        )}
      </section>
    </main>
  );
}

export default Page;
