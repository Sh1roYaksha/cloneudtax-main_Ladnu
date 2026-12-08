"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { findPropertyByUid } from "@/lib/staticData";

export default function LandingSearch({ sampleUid }) {
  const [value, setValue] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const { setSearchKeyword } = useAuth();
  const router = useRouter();

  const search = async (query) => {
    const text = (query ?? "").toString().trim();
    setIsSearching(true);

    if (text) {
      const match = await findPropertyByUid(text).catch(() => null);
      if (match) {
        router.push(`/property/${encodeURIComponent(match.property_uid_service_no)}`);
        return;
      }
    }

    setSearchKeyword({ page: 1, limit: 10, property_uid_service_no: text });
    router.push("/property-search-and-pay-tax");
  };

  return (
    <>
      <form
        className="hero-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          search(value);
        }}
      >
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-label="Property UID or service number"
          placeholder="Property UID or service number"
          autoComplete="off"
          spellCheck="false"
        />
        <button type="submit" className="btn btn--primary" disabled={isSearching}>
          {isSearching ? "Searching…" : "Find property"}
        </button>
      </form>
      {sampleUid && (
        <p className="hero-hint">
          A UID looks like{" "}
          <button
            type="button"
            onClick={() => {
              setValue(sampleUid);
              search(sampleUid);
            }}
          >
            {sampleUid}
          </button>
        </p>
      )}
    </>
  );
}
