import board from "@board/profile.mjs";

const readNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const defaultMunicipality = board;

export const municipality = {
  ...defaultMunicipality,
  name: process.env.NEXT_PUBLIC_MUNICIPALITY_NAME || defaultMunicipality.name,
  shortName: process.env.NEXT_PUBLIC_MUNICIPALITY_SHORT_NAME || defaultMunicipality.shortName,
  district: process.env.NEXT_PUBLIC_MUNICIPALITY_DISTRICT || defaultMunicipality.district,
  state: process.env.NEXT_PUBLIC_MUNICIPALITY_STATE || defaultMunicipality.state,
  portalName: process.env.NEXT_PUBLIC_PORTAL_NAME || defaultMunicipality.portalName,
  tagline: process.env.NEXT_PUBLIC_PORTAL_TAGLINE || defaultMunicipality.tagline,
  logo: process.env.NEXT_PUBLIC_MUNICIPALITY_LOGO || defaultMunicipality.logo,
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || defaultMunicipality.apiBaseUrl,
  portalUrl: process.env.NEXT_PUBLIC_PORTAL_URL || defaultMunicipality.portalUrl,
  contact: {
    ...defaultMunicipality.contact,
    office: process.env.NEXT_PUBLIC_CONTACT_OFFICE || defaultMunicipality.contact.office,
    address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || defaultMunicipality.contact.address,
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || defaultMunicipality.contact.phone,
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || defaultMunicipality.contact.email,
  },
  statistics: {
    ...defaultMunicipality.statistics,
    wards: readNumber(process.env.NEXT_PUBLIC_WARD_COUNT, defaultMunicipality.statistics.wards),
  },
};

export const getMunicipalityUrl = (path = "") =>
  `${municipality.portalUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

export default municipality;
