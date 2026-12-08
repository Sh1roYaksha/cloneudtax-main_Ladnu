"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/icon/icon";
import { useAuth } from "@/context/authContext";
import { navigation, isActiveRoute } from "./navigation";

const sampleLandRecords = {
  "Approved layout plans": {
    title: "Approved Layout Plan",
    summary:
      "Approved revision plan for plotted developments and infrastructure corridors.",
    documentId: "LP-2024-118",
    issuedOn: "18 Oct 2024",
  },
  "Approved master plan": {
    title: "Master Plan Record",
    summary:
      "Long-term land-use and zoning blueprint for the municipal planning area.",
    documentId: "MP-2045-A",
    issuedOn: "02 Nov 2024",
  },
  "Revenue map": {
    title: "Revenue Map",
    summary:
      "Parcel-level revenue map showing property boundaries and ward segmentation.",
    documentId: "RM-32/2024",
    issuedOn: "12 Sep 2024",
  },
  "Blueprint download": {
    title: "Blueprint Download",
    summary:
      "Downloadable base plan for site verification, layout review, and documentation.",
    documentId: "BP-03-V3.1",
    issuedOn: "14 Nov 2024",
  },
};

export default function RailNav() {
  const pathname = usePathname();
  const { isAuthenticated, logout, setShowContactUsModal } = useAuth();
  const [selected, setSelected] = useState("Approved layout plans");
  const record = sampleLandRecords[selected];

  return (
    <>
      <nav className="rail-nav" aria-label="Main menu">
        {navigation.map((item) => {
          const active = isActiveRoute(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rail-link${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          );
        })}

        <details className="rail-group">
          <summary className="rail-link">
            <Icon name="file" />
            Land records
            <Icon name="chevron-down" size={16} className="rail-caret" />
          </summary>
          <div className="rail-sub">
            {Object.keys(sampleLandRecords).map((label) => (
              <button
                key={label}
                type="button"
                className={selected === label ? "is-active" : undefined}
                aria-pressed={selected === label}
                onClick={() => setSelected(label)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="rail-record" aria-live="polite">
            <strong>{record.title}</strong>
            <p>{record.summary}</p>
            <div className="rail-record-meta">
              <span>{record.documentId}</span>
              <span>{record.issuedOn}</span>
            </div>
            <p className="rail-record-note">Sample record</p>
          </div>
        </details>
      </nav>

      <div className="rail-foot">
        <button type="button" className="rail-link" onClick={() => setShowContactUsModal(true)}>
          <Icon name="help" />
          Contact the office
        </button>
        {isAuthenticated ? (
          <button type="button" className="rail-link" onClick={logout}>
            <Icon name="user" />
            Sign out
          </button>
        ) : (
          <Link
            href="/login"
            className={`rail-link${pathname === "/login" ? " is-active" : ""}`}
          >
            <Icon name="user" />
            Staff sign in
          </Link>
        )}
      </div>
    </>
  );
}
