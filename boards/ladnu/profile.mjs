// Ladnu Municipal Board. Selected when NEXT_PUBLIC_BOARD is "ladnu".
// TODO: every empty value below must be filled before Ladnu can build;
// `NEXT_PUBLIC_BOARD=ladnu npm run check-board` lists what is still missing.
const profile = {
  name: "Ladnu Municipal Board", // TODO: confirm the official name
  shortName: "Ladnu",
  district: "Didwana-Kuchaman", // TODO: confirm (was Nagaur before 2023)
  state: "Rajasthan",
  portalName: "Property Tax Information Management System",
  tagline: "A simple, transparent way to manage municipal property tax.",
  logo: "", // TODO: add the logo to public/images/ and put its path here
  // The API built into this app (src/app/backend/). Set STAFF_ACCOUNTS,
  // AUTH_SECRET and the CONTACT_/RESEND_ variables in Vercel to switch on
  // staff sign-in and the enquiry form (see .env.example).
  apiBaseUrl: "/backend",
  portalUrl: "", // TODO: public site URL
  contact: {
    office: "Ladnu Municipal Board",
    address: "Ladnu, Didwana-Kuchaman, Rajasthan",
    phone: "",
    email: "",
  },
  // TODO: census and area figures
  statistics: {
    tehsilArea: "",
    ruralArea: "",
    urbanArea: "",
    population: "",
    urbanPopulation: "",
    ruralPopulation: "",
    density: "",
    wards: 45,
    households: "",
    literacy: "",
  },
  // TODO: assessed property counts by use
  propertyBreakdown: [
    { label: "Industrial", value: 0 },
    { label: "Residential", value: 0 },
    { label: "Commercial", value: 0 },
    { label: "Institutional", value: 0 },
    { label: "Other", value: 0 },
  ],
  history: "", // TODO: short history of Ladnu
  // Home page service list. Icons and descriptions are matched on the label.
  quickAccess: [
    { label: "Property search & pay tax", link: "/property-search-and-pay-tax" },
    { label: "GIS map search", link: "/gis-map-view" },
    { label: "DLC rates", link: "/dlc-rates" },
    { label: "Raise objection", link: "/property-search-and-pay-tax" },
    { label: "No dues certificate", link: "/property-search-and-pay-tax" },
  ],
  // Where the GIS map opens, and the example shown in the coordinate search box.
  map: {
    center: [27.6431, 74.3939], // centre of the 45 ward boundaries
    coordinateExample: "27.6529, 74.3815",
  },
  // Optional floor-wise outlines, e.g.
  // { key: "W_05_GF", label: "Ward 5 ground floor", file: "w05_gf.geojson.json", color: "#4ade80" }
  floorLayers: [],
};

export default profile;
