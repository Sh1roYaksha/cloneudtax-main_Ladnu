// Display helpers shared by the tables, the property record and the map.

const rupeeFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

/** "603" -> "₹603", "125000.5" -> "₹1,25,000.5". Non-numbers come back as "–". */
export function formatRupees(value) {
  if (value === null || value === undefined || value === "") return "–";
  const amount = Number(value);
  return Number.isFinite(amount) ? `₹${rupeeFormat.format(amount)}` : "–";
}

/** Lower-case key used for category colours ("Residential" -> "residential"). */
export const categoryKey = (value) => (value || "other").toString().trim().toLowerCase();

/** Treats the register's "-" and empty strings as missing. */
export const hasValue = (value) =>
  value !== null && value !== undefined && String(value).trim() !== "" && String(value).trim() !== "-";
