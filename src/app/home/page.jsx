import Link from "next/link";
import Icon from "@/components/icon/icon";
import WardSheet from "@/components/wardSheet/wardSheet";
import LandingSearch from "@/components/landingSearch/landingSearch";
import FrequentlyAskedQuestions from "@/components/frequentlyAskedQuestions/frequentlyAskedQuestions";
import ContactUs from "@/components/contactUs/contactUs";
import municipality from "@/config/municipality";
import { getWardMap } from "@/lib/wardMap";

// What each quick-access entry does, matched on its label so a municipality
// can reorder or rename entries in the config without breaking the page.
const serviceDetails = [
  {
    match: /map|gis/i,
    icon: "map",
    text: "See wards, plots and floor outlines on satellite and drone imagery.",
  },
  {
    match: /dlc|rate/i,
    icon: "rupee",
    text: "Look up land rates by colony and financial year.",
  },
  {
    match: /objection/i,
    icon: "flag",
    text: "Open your property record to dispute an assessment.",
  },
  {
    match: /dues|certificate/i,
    icon: "certificate",
    text: "Issued from your property record once every due is cleared.",
  },
  {
    match: /search|pay/i,
    icon: "building",
    text: "Find a property record, check what is due and download the tax bill.",
  },
];

const describe = (label) =>
  serviceDetails.find((entry) => entry.match.test(label)) || { icon: "file", text: "" };

const formatCount = (value) => Number(value).toLocaleString("en-IN");

export default function Home() {
  const stats = municipality.statistics;
  const wardMap = getWardMap();
  const wardsWithRecords = wardMap?.wards.filter((ward) => ward.properties) || [];

  const facts = [
    ["Wards", stats.wards],
    ["Residents", stats.population],
    ["Households", stats.households],
    ["Urban area", stats.urbanArea],
  ];

  const breakdown = [...municipality.propertyBreakdown].sort((a, b) => b.value - a.value);
  const assessed = breakdown.reduce((total, item) => total + item.value, 0);

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="hero-board">{municipality.name}</p>
          <h1>Find your property. See what is due.</h1>
          <p className="hero-lede">
            Every assessed property in {municipality.shortName} sits on one
            register and one map. Search by property UID or service number to
            open its record.
          </p>
          <LandingSearch sampleUid={wardMap?.sampleUid} />
        </div>

        {wardMap && (
          <Link href="/gis-map-view" className="hero-map" aria-label="Open the GIS map">
            <WardSheet />
            <span className="hero-map-caption">
              {wardsWithRecords.length > 0 ? (
                <span>
                  <i aria-hidden="true" />
                  {wardsWithRecords.length === 1
                    ? `Ward ${wardsWithRecords[0].number}: ${formatCount(wardMap.recordCount)} properties on the register`
                    : `${formatCount(wardMap.recordCount)} properties on the register in ${wardsWithRecords.length} wards`}
                </span>
              ) : (
                <span>{wardMap.wards.length} municipal wards</span>
              )}
              <span className="hero-map-open">
                Open the map <Icon name="chevron" size={16} />
              </span>
            </span>
          </Link>
        )}
      </section>

      <div className="home-columns">
        <section aria-labelledby="services-title">
          <h2 className="home-section-title" id="services-title">
            What you can do here
          </h2>
          <div className="service-list">
            {municipality.quickAccess.map((item) => {
              const detail = describe(item.label);
              return (
                <Link className="service-row" href={item.link} key={item.label}>
                  <span className="service-row-icon">
                    <Icon name={detail.icon} size={22} />
                  </span>
                  <span>
                    <strong>{item.label}</strong>
                    {detail.text && <span>{detail.text}</span>}
                  </span>
                  <Icon name="chevron" size={18} />
                </Link>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="facts-title">
          <h2 className="home-section-title" id="facts-title">
            {municipality.shortName} in figures
          </h2>
          <dl className="facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {assessed > 0 && (
            <div className="mix">
              <p>
                <strong>{formatCount(assessed)}</strong> assessed properties, by use
              </p>
              <div className="mix-bar" aria-hidden="true">
                {breakdown.map((item) => (
                  <span
                    key={item.label}
                    data-cat={item.label.toLowerCase()}
                    style={{ flexGrow: item.value }}
                  />
                ))}
              </div>
              <ul className="mix-legend">
                {breakdown.map((item) => (
                  <li key={item.label}>
                    <span className="cat-dot" data-cat={item.label.toLowerCase()} />
                    <strong>{formatCount(item.value)}</strong>
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <div className="home-columns">
        <FrequentlyAskedQuestions />
        <ContactUs />
      </div>
    </main>
  );
}
