"use client";

import { useRef, useState } from "react";
import { toast } from "react-toastify";
import Icon from "@/components/icon/icon";
import municipality from "@/config/municipality";
import styles from "./generateChallan.module.css";

const formatAmount = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount)
    : "-";
};

const displayValue = (value) => {
  if (value === null || value === undefined || value === "" || value === "-") {
    return "-";
  }
  return String(value);
};

const formatArea = (value, unit) =>
  value && value !== "-" ? `${value} ${unit}` : value;

const getLedgerRows = (property) =>
  Object.keys(property || {})
    .filter((key) => /^fy_\d{4}_\d{4}_debit$/.test(key))
    .map((debitKey) => {
      const yearKey = debitKey.slice(0, -"_debit".length);
      const year = yearKey.slice(3).replace("_", "-");
      return {
        year,
        debit: property[debitKey],
        credit: property[`${yearKey}_credit`],
        balance: property[`${yearKey}_balance`],
      };
    })
    .filter(
      ({ debit, credit, balance }) =>
        Number(debit || 0) !== 0 ||
        Number(credit || 0) !== 0 ||
        Number(balance || 0) !== 0
    )
    .sort((a, b) => a.year.localeCompare(b.year));

const propertyFields = (property) => {
  const mobileNumber = property.owner_mobile_no
    ?.split(",")
    .map((mobile) => mobile.trim())
    .filter((mobile) => mobile && mobile !== "-")
    .join(", ");

  return [
    ["Previous property ID", property.old_assigned_property_id],
    ["Owner / occupier", property.owner_name],
    ["Mobile number", mobileNumber || "Not provided"],
    ["Ownership", property.ownership_type],
    [
      "Property address",
      [property.assigned_house_number, property.address_line_2]
        .filter(Boolean)
        .join(", "),
    ],
    [
      "Category / type",
      [property.property_category, property.property_type]
        .filter(Boolean)
        .join(" / "),
    ],
    ["Usage", property.property_usage],
    ["Plot area", formatArea(property.plot_area_in_sqyd, "sq yd")],
    ["Built-up area", formatArea(property.built_up_area_in_sqyd, "sq yd")],
    ["Vacant area", formatArea(property.vacant_area_in_sqyd, "sq yd")],
    ["Road width", formatArea(property.front_road_width_in_ft, "ft")],
    ["Construction year", property.building_construction_year],
    ["Number of floors", property.floor_count],
  ];
};

const rebateFields = [
  ["Full-payment penalty rebate", "rebate_100_percent_reb_pen_only_for_full_payment"],
  ["Female ownership rebate", "rebate_10_percent_rebate_for_female"],
  ["Early payment rebate (10%)", "rebate_early_payment_10_percent"],
  ["Early payment rebate (5%)", "rebate_early_payment_5_percent"],
];

const notes = [
  "यह नगरिय विकास कर सूचना पत्र/नोटिस कार्यालय रिकॉर्ड के अनुसार प्रेषित किया जा रहा है।",
  "यह सूचना/बिल नगर पालिका के उपलब्ध रिकॉर्ड के आधार पर तैयार किया गया है।",
  `बिल में दर्शाई गई किसी सूचना पर आपत्ति होने पर ${municipality.portalUrl} पर अगले 30 दिनों में दर्ज करें।`,
  "किसी अन्य व्यक्ति के नाम से इस संपत्ति का बिल प्राप्त होने पर संबंधित दस्तावेजों सहित नगर पालिका की UD Tax शाखा से संपर्क करें।",
  "पूर्व में जमा राशि के समायोजन के लिए मूल रसीद और उसकी प्रति नगर पालिका की UD Tax शाखा में प्रस्तुत करें।",
  "यह नगरिय विकास कर बिल संपत्ति के स्वामित्व का प्रमाण नहीं है।",
  `किसी भी जानकारी के लिए ${municipality.portalUrl} पर जाएं या नगर पालिका कार्यालय से संपर्क करें।`,
];

function ChallanHeader({ pageLabel }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerMark} aria-hidden="true">
        {municipality.shortName.slice(0, 1)}
      </div>
      <div className={styles.headerText}>
        <p className={styles.eyebrow}>
          {municipality.district}, {municipality.state}
        </p>
        <h1>{municipality.name}</h1>
        <p className={styles.documentTitle}>Urban Development Tax Bill</p>
      </div>
      <div className={styles.pageLabel}>{pageLabel}</div>
    </header>
  );
}

function LedgerTable({ rows }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Financial year</th>
          <th className={styles.amountCell}>Tax debit (Rs.)</th>
          <th className={styles.amountCell}>Credit (Rs.)</th>
          <th className={styles.amountCell}>Balance (Rs.)</th>
        </tr>
      </thead>
      <tbody>
        {rows.length ? (
          rows.map((row) => (
            <tr key={row.year}>
              <td>{row.year}</td>
              <td className={styles.amountCell}>{formatAmount(row.debit)}</td>
              <td className={styles.amountCell}>{formatAmount(row.credit)}</td>
              <td className={styles.amountCell}>{formatAmount(row.balance)}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={4} className={styles.emptyRow}>
              No tax ledger entries are available.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

function GenerateChallan({ property = {} }) {
  const documentRef = useRef(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const ledgerRows = getLedgerRows(property);
  const firstPageLedger = ledgerRows.slice(0, 10);
  const remainingLedger = ledgerRows.slice(10);
  const ledgerPages = [];
  for (let index = 0; index < remainingLedger.length; index += 16) {
    ledgerPages.push(remainingLedger.slice(index, index + 16));
  }

  const summaryRows = [
    ["Tax due before current year", property.total_tax_before_current_year],
    ["Current-year tax", property.tax_amount_current_year],
    ["Penalty", property.penalty],
    ...rebateFields
      .map(([label, field]) => [label, property[field]])
      .filter(([, value]) => Number(value) > 0),
  ];
  const calculatedDue =
    Number(property.total_tax_before_current_year || 0) +
    Number(property.tax_amount_current_year || 0) +
    Number(property.penalty || 0) -
    rebateFields.reduce((total, [, field]) => total + Number(property[field] || 0), 0);
  const amountDue =
    property.total_amount_due !== null &&
    property.total_amount_due !== undefined &&
    property.total_amount_due !== ""
      ? property.total_amount_due
      : calculatedDue;
  const propertyId = displayValue(property.property_uid_service_no);

  const downloadBill = async () => {
    if (!documentRef.current || isGenerating) return;

    setIsGenerating(true);
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const pages = Array.from(
        documentRef.current.querySelectorAll(`.${styles.page}`)
      );
      // Loaded on click: jsPDF + html2canvas are ~100 kB gzipped and only
      // needed when a citizen actually downloads a challan.
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import("jspdf"),
        import("html2canvas"),
      ]);
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageWidth = 190;
      const margin = 10;

      for (const [index, page] of pages.entries()) {
        const canvas = await html2canvas(page, {
          backgroundColor: "#ffffff",
          scale: 2,
          logging: false,
          useCORS: true,
        });
        const imageHeight = (canvas.height * pageWidth) / canvas.width;
        if (index > 0) pdf.addPage();
        pdf.addImage(
          canvas.toDataURL("image/jpeg", 0.96),
          "JPEG",
          margin,
          margin,
          pageWidth,
          imageHeight,
          undefined,
          "FAST"
        );
      }

      const safePropertyId = propertyId.replace(/[^a-zA-Z0-9_-]/g, "-");
      pdf.save(`tax-bill-${safePropertyId}.pdf`);
    } catch (error) {
      console.error("Failed to generate the tax bill:", error);
      toast.error("The tax bill could not be created. Try again in a moment.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <button
        className="btn btn--primary"
        onClick={downloadBill}
        type="button"
        disabled={isGenerating}
      >
        <Icon name="download" size={18} />
        {isGenerating ? "Preparing the bill…" : "Download tax bill"}
      </button>

      <div className={styles.renderRoot} aria-hidden="true">
        <div ref={documentRef}>
          <article className={styles.page}>
            <ChallanHeader pageLabel="PROPERTY TAX DEMAND" />
            <div className={styles.metadata}>
              <span>
                <strong>Property UID</strong>
                {propertyId}
              </span>
              <span>
                <strong>Ward</strong>
                {displayValue(property.ward)}
              </span>
              <span>
                <strong>Latest tax year on record</strong>
                {ledgerRows.at(-1)?.year || "-"}
              </span>
            </div>

            <section className={styles.section}>
              <h2>Property and owner details</h2>
              <div className={styles.detailsGrid}>
                {propertyFields(property).map(([label, value]) => (
                  <div className={styles.detail} key={label}>
                    <span>{label}</span>
                    <strong>{displayValue(value)}</strong>
                  </div>
                ))}
              </div>
            </section>

            <section className={styles.section}>
              <h2>Tax ledger</h2>
              <LedgerTable rows={firstPageLedger} />
            </section>

            <section className={styles.section}>
              <h2>Tax due summary</h2>
              <table className={`${styles.table} ${styles.summaryTable}`}>
                <tbody>
                  {summaryRows.map(([label, value]) => (
                    <tr key={label}>
                      <td>{label}</td>
                      <td className={styles.amountCell}>{formatAmount(value)}</td>
                    </tr>
                  ))}
                  <tr className={styles.totalRow}>
                    <td>Total amount due (Rs.)</td>
                    <td className={styles.amountCell}>{formatAmount(amountDue)}</td>
                  </tr>
                </tbody>
              </table>
            </section>

            <footer className={styles.footer}>
              Generated by {municipality.portalName}
              <span>{municipality.portalUrl}</span>
            </footer>
          </article>

          {ledgerPages.map((rows, index) => (
            <article className={styles.page} key={`ledger-${index}`}>
              <ChallanHeader pageLabel="TAX LEDGER" />
              <section className={styles.section}>
                <h2>Tax ledger continued</h2>
                <LedgerTable rows={rows} />
              </section>
              <footer className={styles.footer}>
                Property UID: {propertyId}
                <span>Page {index + 2}</span>
              </footer>
            </article>
          ))}

          <article className={styles.page}>
            <ChallanHeader pageLabel="IMPORTANT INFORMATION" />
            <section className={styles.section}>
              <h2>Notes for the property owner</h2>
              <ol className={styles.notes}>
                {notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ol>
            </section>
            <div className={styles.signatures}>
              <div>
                <span>Revenue Officer</span>
                <strong>{municipality.name}</strong>
              </div>
              <div>
                <span>Owner / occupier</span>
                <strong>{displayValue(property.owner_name)}</strong>
              </div>
            </div>
            <footer className={styles.footer}>
              This bill is not proof of property ownership.
              <span>{municipality.portalUrl}</span>
            </footer>
          </article>
        </div>
      </div>
    </>
  );
}

export default GenerateChallan;
