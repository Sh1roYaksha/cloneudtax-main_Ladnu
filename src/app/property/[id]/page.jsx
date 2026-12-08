"use client";
import React, { useState, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import ReactToPrint from "react-to-print";
import { toast } from "react-toastify";
import CommonTable from "@/components/commonTable/commonTable";
import OwnerTable from "@/components/ownerTable/ownerTable";
import AlternatingColumnTable from "@/components/alternatingColumnTable/alternatingColumnTable";
import FloorTable from "@/components/floorTable/floorTable";
import PropertyTaxLedgerTable from "@/components/propertyTaxLedgerTable/propertyTaxLedgerTable";
import GenerateChallan from "@/components/generateChallan/generateChallan";
import Icon from "@/components/icon/icon";
import withAuth from "@/hoc/withAuth";
import { useAuth } from "@/context/authContext";
import { apiGet } from "@/utils/axioInstance/http";
import { filterKeysStartingWith } from "@/utils/helpers";
import { categoryKey, formatRupees, hasValue } from "@/utils/format";
import { useDataset } from "@/lib/staticData";

// Defined once at module scope: creating it inside the component made React
// treat it as a brand-new component on every render, remounting the whole
// Leaflet map (and re-downloading tiles) on each state change.
const Mymap = dynamic(() => import("@/components/map/map"), {
  loading: () => (
    <div className="map-placeholder" style={{ height: 340 }}>
      <span className="spinner" aria-hidden="true" />
      Loading the map…
    </div>
  ),
  ssr: false,
});

function Page({ params }) {
  const decodedParam = decodeURIComponent(params.id);
  const properties = useDataset("properties");
  const floors = useDataset("floors");

  if (!properties || !floors) {
    return (
      <main className="page">
        <div className="empty-state">
          <span className="spinner" aria-hidden="true" />
          <span>Opening the property record…</span>
        </div>
      </main>
    );
  }

  const found = properties.find(
    (item) => item.property_uid_service_no === decodedParam
  );
  const foundFloor = floors.filter((item) => item.property === decodedParam);

  if (!found) {
    return (
      <main className="page">
        <div className="not-found">
          <h1>No property has this UID.</h1>
          <p>
            <strong>{decodedParam}</strong> is not on the register. Check the
            UID on your tax bill, or search by owner name or house number.
          </p>
          <div className="not-found-actions">
            <Link className="btn" href="/property-search-and-pay-tax">
              Search properties
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <PropertyView
      key={decodedParam}
      decodedParam={decodedParam}
      found={found}
      foundFloor={foundFloor}
    />
  );
}

function PropertyView({ decodedParam, found, foundFloor }) {
  let reversedCoordinates = [];
  if (found && found.centroid && Array.isArray(found.centroid.coordinates)) {
    reversedCoordinates = [...found.centroid.coordinates].reverse();
  }
  const [propertyDetails, setPropertyDetails] = useState(found);
  const [floorDetails, setFloorDetails] = useState(foundFloor);
  const [financialYears, setFinancialYears] = useState(
    filterKeysStartingWith(found, "fy_")
  );

  const [dbId, setDbId] = useState("");
  const [centroidCoordinates, setCentroidCoordinates] =
    useState(reversedCoordinates);
  const { setPropertyGeojson } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  let pagePrintRef = useRef(null);

  // State to sync with PropertyTaxLedgerTable
  const [taxSummary, setTaxSummary] = useState({
    total_tax_before_current_year:
      found?.total_tax_before_current_year + ".00" || "0.00",
    tax_amount_current_year: found?.tax_amount_current_year + ".00" || "0.00",
    penalty: found?.penalty + ".00" || "0.00",
    rebate_100_percent_reb_pen_only_for_full_payment:
      found?.rebate_100_percent_reb_pen_only_for_full_payment + ".00" || "0.00",
    rebate_10_percent_rebate_for_female:
      found?.rebate_10_percent_rebate_for_female + ".00" || "0.00",
    total_amount_due: found?.total_amount_due + ".00" || "0.00",
  });

  const fetchPropertyDetails = async () => {
    let params = {
      page: 1,
      property_uid_service_no: decodedParam || null,
    };
    try {
      setIsLoading(true);
      const res = await apiGet(`/property`, params);
      if (res) {
        let sortedPropertyDetails = res.data?.results.data.data.sort((a, b) => {
          // Convert the updated_at strings to Date objects for comparison
          const dateA = new Date(a.updated_at);
          const dateB = new Date(b.updated_at);

          // Sort in descending order
          return dateB - dateA;
        });
        setPropertyDetails(sortedPropertyDetails);
        setPropertyGeojson(JSON.parse(res.data?.results.data.data[0].geometry));
        let objId =
          res?.data?.results.data.data[0].url.split("/")[
            res?.data?.results.data.data[0].url.split("/").length - 2
          ];
        setDbId(objId);
        let y = await res.data?.results.data.data[0]?.centroid_coordinates
          ?.centroid_y;
        let x = await res.data?.results.data.data[0]?.centroid_coordinates
          ?.centroid_x;
        setCentroidCoordinates([y, x]);
        setFinancialYears(
          filterKeysStartingWith(res.data?.results.data.data[0], "fy_")
        );

        // let flooors = ascendingSorted.map(({ floor_number }) => floor_number);
        // setFloors(flooors);
      } else {
        console.log("error in fetching properties");
      }
    } catch (error) {
      console.error("Error fetching properties:", error);
    } finally {
      setIsLoading(false);
    }
  };


  const years = Object.keys(financialYears);
  let runningBalance = 0;

  // --- Generate valuesArray ---
  const valuesArray = [];

  // Financial year rows
  years.forEach((year) => {
    const debit = Math.round(Number(financialYears[year]?.debit || 0));
    const credit = Math.round(Number(financialYears[year]?.credit || 0));
    const balance = runningBalance + credit - debit;
    runningBalance = balance;

    valuesArray.push([
      year,
      `01-04-${year.split("-")[0]}`,
      "Tax Bill",
      debit.toFixed(2),
      credit.toFixed(2),
      balance.toFixed(2),
    ]);
  });

  // Penalty row
  const penalty = Math.round(Number(propertyDetails?.penalty || 0));
  runningBalance += penalty;

  valuesArray.push([
    "Penalty",
    " ",
    penalty.toFixed(2),
    "0.00",
    runningBalance.toFixed(2),
  ]);

  // Rebate rows
  const rebates = [
    {
      label: "Rebate(100% Reb. Pen. only for full payment)",
      key: "rebate_100_percent_reb_pen_only_for_full_payment",
    },
    {
      label: "Rebate(10% Rebate for Female)",
      key: "rebate_10_percent_rebate_for_female",
    },
    {
      label: "Rebate(Early Payment 10%)",
      key: "rebate_early_payment_10_percent",
    },
    {
      label: "Rebate(Early payment 5%)",
      key: "rebate_early_payment_5_percent",
    },
  ];

  rebates.forEach(({ label, key }) => {
    const credit = Math.round(Number(propertyDetails?.[key] || 0));
    runningBalance += credit;

    valuesArray.push([
      label,
      "",
      "0.00",
      credit.toFixed(2),
      runningBalance.toFixed(2),
    ]);
  });

  // Closing balance
  valuesArray.push(["Closing Balance", "", "", "", runningBalance.toFixed(2)]);

  // --- Generate nameArray ---
  const nameArray = [
    ...years.map((year) => [
      year,
      "",
      "",
      `fy_${year.replace("-", "_")}_debit`,
      `fy_${year.replace("-", "_")}_credit`,
      "",
    ]),
    ["yy", "yy", "penalty", "yy", "yy", ""],
    [
      "yy",
      "yy",
      "yy",
      "rebate_100_percent_reb_pen_only_for_full_payment",
      "yy",
      "",
    ],
    ["yy", "yy", "yy", "rebate_10_percent_rebate_for_female", "yy", ""],
    ["yy", "yy", "yy", "rebate_early_payment_10_percent", "yy", ""],
    ["yy", "yy", "yy", "rebate_early_payment_5_percent", "yy", ""],
    ["yy", "yy", "yy", "yy", "yy", ""],
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(centroidCoordinates.join(", "));
      toast.success("Coordinates copied.");
    } catch (error) {
      toast.error("Could not copy. Your browser blocked clipboard access.");
    }
  };

  // After a refresh from the server the record arrives as a list.
  const record = (Array.isArray(propertyDetails) ? propertyDetails[0] : propertyDetails) || found;
  const amountDue = Number(record.total_amount_due);
  const currentYearTax = Number(record.tax_amount_current_year);
  const hasCoordinates = centroidCoordinates.length === 2;
  const addressLine = [
    hasValue(record.assigned_house_number) ? `House ${record.assigned_house_number}` : null,
    hasValue(record.address_line_2) ? record.address_line_2 : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <main className="page">
      <Link className="back-link" href="/property-search-and-pay-tax">
        <Icon name="back" size={18} />
        Property search
      </Link>

      <header className="record-head">
        <div>
          <p className="record-kicker">Property record</p>
          <h1 className="record-uid">{record.property_uid_service_no}</h1>
          {hasValue(record.owner_name) && <p className="record-owner">{record.owner_name}</p>}
          {addressLine && <p className="record-address">{addressLine}</p>}
          <div className="record-chips">
            <span className="chip" data-cat={categoryKey(record.property_category)}>
              <span className="cat-dot" />
              {record.property_category || "Other"}
            </span>
            {hasValue(record.property_type) && <span className="chip">{record.property_type}</span>}
            {hasValue(record.property_usage) && <span className="chip">{record.property_usage}</span>}
            {hasValue(record.ward) && <span className="chip">Ward {record.ward}</span>}
          </div>
        </div>

        <aside className={`due-card${amountDue > 0 ? "" : " is-clear"}`} aria-label="Tax due">
          <p className="due-card-label">Total amount due</p>
          <p className="due-card-amount">{formatRupees(record.total_amount_due)}</p>
          <p className="due-card-note">
            {amountDue > 0
              ? currentYearTax > 0
                ? `Current-year tax is ${formatRupees(currentYearTax)}. Rebates and penalty are in the summary below.`
                : "Rebates and penalty are in the summary below."
              : "Nothing is due on this property."}
          </p>
          <div className="due-card-actions no-print">
            <GenerateChallan property={record} />
            <ReactToPrint
              trigger={() => (
                <button type="button" className="btn btn--ghost">
                  <Icon name="print" size={18} />
                  Print this record
                </button>
              )}
              onBeforeGetContent={() => {
                // Sections collapsed on screen still belong on paper.
                pagePrintRef.current
                  ?.querySelectorAll("details")
                  .forEach((section) => (section.open = true));
              }}
              content={() => pagePrintRef.current}
            />
          </div>
        </aside>
      </header>

      {hasCoordinates && (
        <section className="panel record-map" aria-label="Property location">
          <Mymap centroidCoordinates={centroidCoordinates} height="340px" width="100%" />
          <button type="button" className="btn btn--ghost btn--sm record-map-copy" onClick={handleCopy}>
            <Icon name="copy" size={16} />
            Copy coordinates
          </button>
        </section>
      )}

      <div ref={pagePrintRef} className="record-sections">
        <CommonTable
          title="Tax due Summary"
          headArray={[
            "Total Tax before current year",
            "Tax Amount (Current Year)",
            "Penalty",
            "Rebate (100% Reb. Pen. only for full payment)",
            "Rebate (10% Rebate for Female)",
            "Total Amount Due",
          ]}
          valuesArray={Object.values(taxSummary)}
          nameArray={Object.keys(taxSummary)}
          onChange={setTaxSummary}
        />

        <CommonTable
          title="Tax Calculation (Current year)"
          headArray={[
            "Usage Category",
            "Area Type",
            "Area (sq yd)",
            "Area (sq mt)",
            "DLC Rate (per Sq.Mt.)",
            "DLC Rate/2000",
            "Tax",
          ]}
          valuesArray={[
            propertyDetails?.usage_category,
            propertyDetails?.area_type,
            Math.round(Number(propertyDetails?.area_sq_yd)) + ".00",
            Math.round(Number(propertyDetails?.area_sq_mt)) + ".00",
            Math.round(Number(propertyDetails?.dlc_rate_per_sq_mt)) + ".00",
            Number(propertyDetails?.dlc_rate_per_2000),
            Math.round(Number(propertyDetails?.tax_amount_current_year)) +
              ".00",
          ]}
          nameArray={[
            "usage_category",
            "area_type",
            "area_sq_yd",
            "area_sq_mt",
            "dlc_rate_per_sq_mt",
            "dlc_rate_per_2000",
            "tax_amount_current_year",
          ]}
          fetchPropertyDetails={fetchPropertyDetails}
          property_uid_service_no={propertyDetails?.property_uid_service_no}
          dbId={dbId}
        />
        <AlternatingColumnTable
          title="Property details"
          property_uid_service_no={propertyDetails?.property_uid_service_no}
          headArray={[
            "Property UID/Service No.",
            "Property Type",
            "Property Usage",
            "Land Use Change",
            "Length (In Ft)",
            "Total Built-up Area (In Sq.yd.)",
            "Plot Area (In sq.yd)",
            "Ownership Type",
            "Road type",
            "Property Category",
            "Property Sub-Type",
            "Land Use in Master Plan-2031",
            "Old Assigned Property ID",
            "Breadth (In Ft)",
            "Vacant Area (In sq.yd)",
            "Multi Story/Commercial Complex",
            "Front Road Width (In Ft.)",
            "Sub Divided Plots",
          ]}
          nameArray={[
            "property_uid_service_no",
            "property_type",
            "property_usage",
            "land_use_change",
            "length_in_ft",
            "built_up_area_in_sqyd",
            "plot_area_in_sqyd",
            "ownership_type",
            "road_type",
            "property_category",
            "property_sub_type",
            "land_use_in_master_plan_2031",
            "old_assigned_property_id",
            "breadth_in_ft",
            "vacant_area_in_sqyd",
            "multi_story_commercial_complex",
            "front_road_width_in_ft",
            "sub_divided_plots",
          ]}
          valuesArray={[
            propertyDetails?.property_uid_service_no,
            propertyDetails?.property_type,
            propertyDetails?.property_usage,
            propertyDetails?.land_use_change,
            propertyDetails?.length_in_ft,
            propertyDetails?.built_up_area_in_sqyd,
            propertyDetails?.plot_area_in_sqyd,
            propertyDetails?.ownership_type,
            propertyDetails?.road_type,
            propertyDetails?.property_category,
            propertyDetails?.property_sub_type,
            propertyDetails?.land_use_in_master_plan_2031,
            propertyDetails?.old_assigned_property_id,
            propertyDetails?.breadth_in_ft,
            propertyDetails?.vacant_area_in_sqyd,
            propertyDetails?.multi_story_commercial_complex,
            propertyDetails?.front_road_width_in_ft,
            propertyDetails?.sub_divided_plots,
          ]}
          propertyUid={dbId}
          fetchPropertyDetails={fetchPropertyDetails}
        />
        <AlternatingColumnTable
          title="Address Details"
          property_uid_service_no={propertyDetails?.property_uid_service_no}
          headArray={[
            "Property Name",
            "Adjacent House Number",
            "Sector",
            "Street/Road Name",
            "Pin Code",
            "District Name",
            "Location (Main Road)",
            "City /Town Name",
            "Assigned House Number",
            "Address Line 2",
            "Ward",
            "Colony",
            "Society",
            "Address Landmark",
            "State Name",
          ]}
          valuesArray={[
            propertyDetails?.property_name,
            Math.round(Number(propertyDetails?.adjacent_house_number)),
            propertyDetails?.sector,
            propertyDetails?.street_road_name,
            propertyDetails?.pin_code,
            propertyDetails?.district_name,
            propertyDetails?.location_main_road,
            propertyDetails?.city_town_name,
            propertyDetails?.assigned_house_number,
            propertyDetails?.address_line_2,
            propertyDetails?.ward,
            propertyDetails?.colony,
            propertyDetails?.society,
            propertyDetails?.address_landmark,
            propertyDetails?.state_name,
          ]}
          nameArray={[
            "property_name",
            "adjacent_house_number",
            "sector",
            "street_road_name",
            "pin_code",
            "district_name",
            "location_main_road",
            "city_town_name",
            "assigned_house_number",
            "address_line_2",
            "ward",
            "colony",
            "society",
            "address_landmark",
            "state_name",
            " ",
          ]}
          propertyUid={dbId}
          fetchPropertyDetails={fetchPropertyDetails}
        />
        <AlternatingColumnTable
          title="Building Information"
          headArray={[
            "Floor Count",
            "Year of Building Permission",
            "Building Construction Year",
            "Free Hold Patta",
            "Lease Deed Patta",
            "Building Permission",
            "Type Of Construction",
            "Approx Age of Building",
            "One Time Deposited",
          ]}
          valuesArray={[
            propertyDetails?.floor_count,
            propertyDetails?.year_of_building_permission,
            propertyDetails?.building_construction_year,
            propertyDetails?.free_hold_patta,
            propertyDetails?.lease_deed_patta,
            propertyDetails?.building_permission,
            propertyDetails?.type_of_construction,
            propertyDetails?.approx_age_of_building,
            propertyDetails?.one_time_deposited,
          ]}
          nameArray={[
            "floor_count",
            "year_of_building_permission",
            "building_construction_year",
            "free_hold_patta",
            "lease_deed_patta",
            "building_permission",
            "type_of_construction",
            "approx_age_of_building",
            "one_time_deposited",
            " ",
          ]}
          propertyUid={dbId}
          fetchPropertyDetails={fetchPropertyDetails}
          property_uid_service_no={propertyDetails?.property_uid_service_no}
        />
        <AlternatingColumnTable
          title="Business Details"
          headArray={[
            "Business Type",
            "Trade License",
            "Name of Shop/Business",
            "License Date",
          ]}
          valuesArray={[
            propertyDetails?.business_type,
            propertyDetails?.trade_license,
            propertyDetails?.name_of_shop_business,
            propertyDetails?.license_date,
          ]}
          nameArray={[
            "business_type",
            "trade_license",
            "name_of_shop_business",
            "license_date",
          ]}
          propertyUid={dbId}
          fetchPropertyDetails={fetchPropertyDetails}
          property_uid_service_no={propertyDetails?.property_uid_service_no}
        />
        <OwnerTable
          title="Owner/Occupier/Attendant Details"
          headArray={[
            "Type",
            "Name",
            "Gender",
            "Relation Type",
            "Relative Name",
            "Ownership share",
            "Profession",
          ]}
          valuesArray={[
            propertyDetails?.type?.split(","),
            propertyDetails?.owner_name?.split(","),
            propertyDetails?.gender?.split(","),
            propertyDetails?.relation_type?.split(","),
            propertyDetails?.relative_name?.split(","),
            propertyDetails?.ownership_share?.split(","),
            propertyDetails?.profession?.split(","),
          ]}
          nameArray={[
            "type",
            "owner_name",
            "gender",
            "relation_type",
            "relative_name",
            "ownership_share",
            "profession",
          ]}
          fetchPropertyDetails={fetchPropertyDetails}
          property_uid_service_no={
            propertyDetails?.[0]?.property_uid_service_no
          }
          dbId={dbId}
        />
        <FloorTable
          title="Floor Details"
          headArray={[
            "Floor Number",
            "From Year",
            "Upto Year",
            "Floor Property Category",
            "Floor Property Type",
            "Floor Property Sub-Type",
            "Floor Property Usage",
            "Carpet Area (In sq yd)",
            "Construction Type",
          ]}
          nameArray={[
            "floor_number",
            "from_year",
            "upto_year",
            "floor_property_category",
            "floor_property_type",
            "floor_property_sub_type",
            "floor_property_usage",
            "carpet_area_in_sq_yd",
            "construction_type",
          ]}
          floorDetails={floorDetails}
          setFloorDetails={setFloorDetails}
        />
        <PropertyTaxLedgerTable
          title="Property Tax Ledger"
          headArray={[
            "Financial Year",
            "Date",
            "Particulars",
            "Debit",
            "Credit",
            "Balance",
          ]}
          nameArray={nameArray}
          valuesArray={valuesArray}
        />
      </div>
    </main>
  );
}

export default withAuth(Page);
