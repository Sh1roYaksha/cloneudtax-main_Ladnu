"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import Icon from "@/components/icon/icon";

const emptyValues = {
  serviceNo: "",
  accountHolder: "",
  mobileNumber: "",
  addressHouseNumber: "",
  wardNo: "",
  colony: "",
  propertyCategory: "",
  landmark: "",
};

const categories = ["Residential", "Commercial", "Institutional", "Industrial", "Other"];

function SearchForm({ sendKeywords, initialValues, wards = [], isLoading }) {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { ...emptyValues, ...initialValues },
  });

  // Keeps the form in step when a search arrives from the home page.
  useEffect(() => {
    reset({ ...emptyValues, ...initialValues });
  }, [initialValues, reset]);

  const clear = () => {
    reset(emptyValues);
    sendKeywords(emptyValues);
  };

  return (
    <form className="panel filter-form" onSubmit={handleSubmit(sendKeywords)} role="search">
      <div className="filter-grid">
        <div className="field">
          <label htmlFor="serviceNo">Property UID or service number</label>
          <input className="input" id="serviceNo" autoComplete="off" spellCheck="false" {...register("serviceNo")} />
        </div>
        <div className="field">
          <label htmlFor="accountHolder">Owner or occupier name</label>
          <input className="input" id="accountHolder" autoComplete="off" {...register("accountHolder")} />
        </div>
        <div className="field">
          <label htmlFor="mobileNumber">Mobile number</label>
          <input className="input" id="mobileNumber" type="tel" inputMode="numeric" autoComplete="off" {...register("mobileNumber")} />
        </div>
        <div className="field">
          <label htmlFor="addressHouseNumber">House number</label>
          <input className="input" id="addressHouseNumber" autoComplete="off" {...register("addressHouseNumber")} />
        </div>
        <div className="field">
          <label htmlFor="wardNo">Ward</label>
          <select className="select" id="wardNo" {...register("wardNo")}>
            <option value="">All wards</option>
            {wards.map((ward) => (
              <option key={ward} value={ward}>
                Ward {ward}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="colony">Colony</label>
          <input className="input" id="colony" autoComplete="off" {...register("colony")} />
        </div>
        <div className="field">
          <label htmlFor="propertyCategory">Category</label>
          <select className="select" id="propertyCategory" {...register("propertyCategory")}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="landmark">Landmark</label>
          <input className="input" id="landmark" autoComplete="off" {...register("landmark")} />
        </div>
      </div>
      <div className="filter-actions">
        <button type="submit" className="btn" disabled={isLoading}>
          <Icon name="search" size={18} />
          {isLoading ? "Loading register…" : "Search"}
        </button>
        <button type="button" className="btn btn--quiet" onClick={clear}>
          Clear filters
        </button>
      </div>
    </form>
  );
}

export default SearchForm;
