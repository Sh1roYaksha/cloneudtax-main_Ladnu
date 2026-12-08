// Checks the selected board's data and copies it into public/data/.
// Runs before `next dev` and `next build` (see package.json), or on its own:
//   npm run check-board               check and copy the board in NEXT_PUBLIC_BOARD
//   npm run check-board -- --check    check only, copy nothing
// The files must have the same shape as the Ratangarh portal's (the reference).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import nextEnv from "@next/env";
import { boardDir, boardId } from "./board.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
nextEnv.loadEnvConfig(root, process.argv.includes("--dev"));

const checkOnly = process.argv.includes("--check");
const errors = [];
const warnings = [];

// Field lists of the reference data (from the Ratangarh portal). Missing fields fail the
// check; extra fields are only reported.
const PROPERTY_FIELDS = [
  "address_landmark", "address_line_2", "adjacent_house_number", "approx_age_of_building",
  "area_sq_mt", "area_sq_yd", "area_type", "assigned_house_number", "breadth_in_ft",
  "building_construction_year", "building_permission", "built_up_area_in_sqyd", "business_type",
  "centroid", "city_town_name", "colony", "district_name", "dlc_rate_per_2000",
  "dlc_rate_per_sq_mt", "floor_count", "free_hold_patta", "front_road_width_in_ft", "gender",
  "geometry", "id", "land_use_change", "land_use_in_master_plan_2031", "lease_deed_patta",
  "length_in_ft", "license_date", "location_main_road", "multi_story_commercial_complex",
  "name_of_shop_business", "old_assigned_property_id", "one_time_deposited", "owner_mobile_no",
  "owner_name", "ownership_share", "ownership_type", "penalty", "pin_code", "plot_area_in_sqyd",
  "profession", "property_category", "property_name", "property_photo", "property_photo_url",
  "property_sub_type", "property_type", "property_uid_service_no", "property_usage",
  "rebate_100_percent_reb_pen_only_for_full_payment", "rebate_10_percent_rebate_for_female",
  "rebate_early_payment_10_percent", "rebate_early_payment_5_percent", "relation_type",
  "relative_name", "road_type", "sector", "society", "sr_no", "state_name", "street_road_name",
  "sub_divided_plots", "tax_amount_current_year", "tax_in_rs", "total_amount_due",
  "total_tax_before_current_year", "trade_license", "type", "type_of_construction",
  "usage_category", "vacant_area_in_sqyd", "ward", "year_of_building_permission",
];
const FLOOR_FIELDS = [
  "id", "property", "floor_number", "from_year", "upto_year", "floor_property_category",
  "floor_property_type", "floor_property_sub_type", "floor_property_usage",
  "carpet_area_in_sq_yd", "construction_type",
];
const DLC_FIELDS = [
  "colony_name", "year", "residential_exterior", "residential_interior", "institutional_exterior",
  "institutional_interior", "commercial_exterior", "commercial_interior", "industry_exterior",
  "industry_interior",
];

const readJson = (file, label) => {
  if (!fs.existsSync(file)) {
    errors.push(`${label}: file is missing (${path.relative(root, file)})`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    errors.push(`${label}: not valid JSON (${err.message})`);
    return null;
  }
};

// Year-wise ledger columns (fy_2015_2016_debit, ...); the tax ledger reads
// whichever years are present.
const LEDGER_FIELD = /^fy_\d{4}_\d{4}_(debit|credit|balance)$/;

const checkFields = (rows, fields, label, allowed = /^$/) => {
  if (!Array.isArray(rows)) return errors.push(`${label}: expected a JSON array of records`);
  if (rows.length === 0) return errors.push(`${label}: has no records`);
  const missing = new Map();
  const extra = new Set();
  rows.forEach((row) => {
    fields.forEach((f) => !(f in row) && missing.set(f, (missing.get(f) || 0) + 1));
    Object.keys(row).forEach((k) => !fields.includes(k) && !allowed.test(k) && extra.add(k));
  });
  missing.forEach((n, f) => errors.push(`${label}: field "${f}" missing in ${n} of ${rows.length} records`));
  if (extra.size) warnings.push(`${label}: extra fields not used by the app: ${[...extra].join(", ")}`);
};

// Coordinates must be WGS84 longitude/latitude around India. Projected data
// (e.g. UTM metres) is the most common conversion mistake.
const badCoordinates = (geometry) => {
  let bad = false;
  const walk = (c) => {
    if (typeof c[0] === "number") {
      const [lng, lat] = c;
      if (!(lng > 60 && lng < 100 && lat > 5 && lat < 40)) bad = true;
    } else c.forEach(walk);
  };
  if (!geometry?.coordinates) return true;
  walk(geometry.coordinates);
  return bad;
};

const checkFeatures = (fc, label, { wardField } = {}) => {
  if (fc === null) return []; // already reported as missing or invalid
  if (fc?.type !== "FeatureCollection" || !Array.isArray(fc.features)) {
    errors.push(`${label}: expected a GeoJSON FeatureCollection`);
    return [];
  }
  if (fc.features.length === 0) errors.push(`${label}: has no features`);
  const bad = fc.features.filter((f) => badCoordinates(f.geometry)).length;
  if (bad) errors.push(`${label}: ${bad} features without WGS84 lng/lat coordinates in India (re-project to EPSG:4326)`);
  if (!wardField) return [];
  const wards = fc.features.map((f) => f.properties?.[wardField]);
  const blank = wards.filter((w) => w === undefined || w === null || w === "").length;
  if (blank) errors.push(`${label}: ${blank} features without a "${wardField}" property`);
  return wards.filter(Boolean).map(String);
};

const dir = boardDir(root);
const id = boardId();
const dataDir = path.join(dir, "data");
const profile = (await import(pathToFileURL(path.join(dir, "profile.mjs")).href)).default;

// Profile
for (const key of ["name", "shortName", "district", "state", "apiBaseUrl", "logo"]) {
  if (!profile[key]) errors.push(`profile: "${key}" is empty`);
}
const center = profile.map?.center;
if (!Array.isArray(center) || badCoordinates({ coordinates: [center[1], center[0]] })) {
  errors.push("profile: map.center must be [latitude, longitude] inside India");
}
if (profile.logo?.startsWith("/") && !fs.existsSync(path.join(root, "public", profile.logo))) {
  errors.push(`profile: logo ${profile.logo} is not in public/`);
}

// Properties
const properties = readJson(path.join(dataDir, "property_details.json"), "property_details.json");
let uids = new Set();
if (properties) {
  checkFields(properties, PROPERTY_FIELDS, "property_details.json", LEDGER_FIELD);
  if (Array.isArray(properties)) {
    if (!properties.some((p) => Object.keys(p).some((k) => LEDGER_FIELD.test(k)))) {
      warnings.push("property_details.json: no fy_YYYY_YYYY_debit/credit/balance columns, so the tax ledger will be empty");
    }
    const list = properties.map((p) => p.property_uid_service_no).filter(Boolean);
    uids = new Set(list);
    if (list.length < properties.length) errors.push(`property_details.json: ${properties.length - list.length} records without property_uid_service_no`);
    if (uids.size < list.length) errors.push(`property_details.json: ${list.length - uids.size} duplicate property_uid_service_no values`);
    const noPoint = properties.filter((p) => p.centroid?.type !== "Point" || badCoordinates(p.centroid)).length;
    if (noPoint) errors.push(`property_details.json: ${noPoint} records without a WGS84 "centroid" Point`);
    const badShape = properties.filter((p) => p.geometry && badCoordinates(p.geometry)).length;
    if (badShape) errors.push(`property_details.json: ${badShape} records whose "geometry" is not WGS84 lng/lat`);
  }
}

// Floors (linked to properties by property_uid_service_no)
const floors = readJson(path.join(dataDir, "floor_detail.json"), "floor_detail.json");
if (floors) {
  checkFields(floors, FLOOR_FIELDS, "floor_detail.json");
  if (Array.isArray(floors) && uids.size) {
    const orphans = floors.filter((f) => !uids.has(f.property)).length;
    if (orphans) warnings.push(`floor_detail.json: ${orphans} floors whose "property" matches no property_uid_service_no`);
  }
}

// Wards
const centroidWards = checkFeatures(readJson(path.join(dataDir, "ward_centroids.json"), "ward_centroids.json"), "ward_centroids.json", { wardField: "ward" });
const boundaryWards = checkFeatures(readJson(path.join(dataDir, "all_ward_boundary.json"), "all_ward_boundary.json"), "all_ward_boundary.json", { wardField: "WARD" });
const onlyIn = (a, b) => a.filter((w) => !b.includes(w));
if (centroidWards.length && boundaryWards.length) {
  const a = onlyIn(centroidWards, boundaryWards);
  const b = onlyIn(boundaryWards, centroidWards);
  if (a.length) errors.push(`wards in ward_centroids.json but not all_ward_boundary.json: ${a.join(", ")}`);
  if (b.length) errors.push(`wards in all_ward_boundary.json but not ward_centroids.json: ${b.join(", ")}`);
  const count = profile.statistics?.wards;
  if (count && count !== boundaryWards.length) warnings.push(`profile says ${count} wards, all_ward_boundary.json has ${boundaryWards.length}`);
}

// Floor-wise layers listed in the profile
for (const layer of profile.floorLayers || []) {
  if (!layer.key || !layer.label || !layer.file || !layer.color) errors.push(`profile: floor layer ${JSON.stringify(layer)} needs key, label, file and color`);
  else checkFeatures(readJson(path.join(dataDir, layer.file), layer.file), layer.file);
}

// DLC rates (bundled into the app)
const dlc = readJson(path.join(dir, "dlc_rates.json"), "dlc_rates.json");
if (dlc) checkFields(dlc, DLC_FIELDS, "dlc_rates.json");

warnings.forEach((w) => console.warn(`  warning  ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`  error    ${e}`));
  console.error(`\nBoard "${id}": ${errors.length} problem(s) in boards/${id}/. Nothing was copied.`);
  process.exit(1);
}

if (!checkOnly) {
  const out = path.join(root, "public", "data");
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  for (const file of fs.readdirSync(dataDir)) {
    if (file.endsWith(".json")) fs.copyFileSync(path.join(dataDir, file), path.join(out, file));
  }
}
console.log(
  `Board "${id}" (${profile.name}): ${properties.length} properties, ${floors.length} floors, ` +
    `${boundaryWards.length} wards, ${dlc.length} DLC rates` +
    (checkOnly ? " - check passed." : " - copied to public/data/.")
);
