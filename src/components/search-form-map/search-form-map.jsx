"use client";
import React from "react";
import { useForm } from "react-hook-form";
import Icon from "@/components/icon/icon";
import { loadDataset, useDataset } from "@/lib/staticData";
import municipality from "@/config/municipality";

const categories = ["Residential", "Commercial", "Institutional", "Industrial", "Other"];

function SearchFormMap({ setCentroidCoordinates, setCategoryFilter }) {
  const [coordinateError, setCoordinateError] = React.useState("");
  const [searchMessage, setSearchMessage] = React.useState("");
  const [isSearching, setIsSearching] = React.useState(false);
  const wardCentroids = useDataset("wardCentroids");
  const { register, handleSubmit, watch } = useForm({
    defaultValues: {
      accountHolder: "",
      addressHouseNumber: "",
      mobileNumber: "",
      serviceNo: "",
      coordinates: "",
    },
  });

  const wards = React.useMemo(
    () =>
      (wardCentroids?.features || [])
        .map((feature) => feature.properties.ward)
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    [wardCentroids]
  );

  const handleFlyToLocation = () => {
    const coords = watch("coordinates");
    const coordinateParts = coords?.split(",").map((part) => part.trim()) || [];
    const [latitude, longitude] = coordinateParts.map(Number);
    if (
      coordinateParts.length === 2 &&
      coordinateParts.every(Boolean) &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      Math.abs(latitude) <= 90 &&
      Math.abs(longitude) <= 180
    ) {
      setCoordinateError("");
      setCentroidCoordinates([latitude, longitude]);
    } else {
      setCoordinateError(`Enter latitude then longitude, separated by a comma. Example: ${municipality.map.coordinateExample}`);
    }
  };

  const submit = async (body) => {
    const wanted = {
      serviceNo: body.serviceNo.trim().toLowerCase(),
      accountHolder: body.accountHolder.trim().toLowerCase(),
      mobileNumber: body.mobileNumber.trim(),
      addressHouseNumber: body.addressHouseNumber.trim().toLowerCase(),
    };
    if (!Object.values(wanted).some(Boolean)) {
      setSearchMessage("Fill in at least one detail to search.");
      return;
    }

    setIsSearching(true);
    setSearchMessage("");
    try {
      let filtered = [...(await loadDataset("properties"))];

      // Handle exact search filters (priority order)
      if (wanted.serviceNo) {
        filtered = filtered.filter(
          (item) => item.property_uid_service_no?.toLowerCase() === wanted.serviceNo
        );
      } else if (wanted.accountHolder) {
        filtered = filtered.filter((item) =>
          item.owner_name?.toLowerCase().includes(wanted.accountHolder)
        );
      } else if (wanted.mobileNumber) {
        filtered = filtered.filter((item) => item.owner_mobile_no === wanted.mobileNumber);
      } else if (wanted.addressHouseNumber) {
        filtered = filtered.filter((item) =>
          item.assigned_house_number?.toLowerCase().includes(wanted.addressHouseNumber)
        );
      }

      if (filtered.length === 1) {
        const [lat, lng] = [...filtered[0].centroid.coordinates].reverse();
        setCentroidCoordinates([lat, lng]);
      } else if (filtered.length === 0) {
        setSearchMessage("No property matches. Check the details and search again.");
      } else {
        setSearchMessage(
          `${filtered.length} properties match. Add another detail, or use the full Property UID.`
        );
      }
    } catch (error) {
      console.error("Error:", error.message);
      setSearchMessage("The register did not load. Check your connection and try again.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleWardFilter = (event) => {
    const ward = wardCentroids?.features.find(
      (item) => item.properties.ward === event.target.value
    );
    if (ward) {
      setCentroidCoordinates([...ward.geometry.coordinates].reverse());
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="gis-form" role="search">
      <div className="field">
        <label htmlFor="gis-service-no">Property UID or service number</label>
        <input id="gis-service-no" className="input" autoComplete="off" spellCheck="false" {...register("serviceNo")} />
      </div>
      <div className="field">
        <label htmlFor="gis-account-holder">Owner or occupier name</label>
        <input id="gis-account-holder" className="input" autoComplete="off" {...register("accountHolder")} />
      </div>
      <div className="field">
        <label htmlFor="gis-mobile-number">Mobile number</label>
        <input id="gis-mobile-number" className="input" type="tel" inputMode="numeric" autoComplete="off" {...register("mobileNumber")} />
      </div>
      <div className="field">
        <label htmlFor="gis-house-number">House number</label>
        <input id="gis-house-number" className="input" autoComplete="off" {...register("addressHouseNumber")} />
      </div>
      <button type="submit" disabled={isSearching} className="btn">
        <Icon name="search" size={18} />
        {isSearching ? "Searching…" : "Show on map"}
      </button>
      {searchMessage && (
        <p className="field-hint" role="status">
          {searchMessage}
        </p>
      )}

      <div className="gis-form-divider" />

      <div className="field">
        <label htmlFor="gis-ward">Go to a ward</label>
        <select id="gis-ward" className="select" defaultValue="" onChange={handleWardFilter}>
          <option value="">Choose a ward</option>
          {wards.map((ward) => (
            <option key={ward} value={ward}>
              {ward}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="gis-category">Show only</label>
        <select
          id="gis-category"
          className="select"
          defaultValue=""
          onChange={(event) => setCategoryFilter(event.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category.toLowerCase()}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="gis-form-divider" />

      <div className="field">
        <label htmlFor="gis-coordinates">Go to coordinates</label>
        <input
          id="gis-coordinates"
          className="input"
          placeholder="Latitude, longitude"
          inputMode="decimal"
          aria-invalid={Boolean(coordinateError)}
          {...register("coordinates")}
        />
        {coordinateError && (
          <p className="field-error" role="alert">
            {coordinateError}
          </p>
        )}
      </div>
      <button type="button" onClick={handleFlyToLocation} className="btn btn--ghost">
        <Icon name="locate" size={18} />
        Go to location
      </button>
    </form>
  );
}

export default SearchFormMap;
