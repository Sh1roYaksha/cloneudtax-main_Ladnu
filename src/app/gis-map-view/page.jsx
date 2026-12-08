"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import withAuth from "@/hoc/withAuth";
import SearchFormMap from "@/components/search-form-map/search-form-map";
import PageHeader from "@/components/pageHeader/pageHeader";
import Icon from "@/components/icon/icon";
import { LAYER_COLORS } from "@/components/map/layerColors";
import municipality from "@/config/municipality";

// Ward boundaries, then the board's floor-wise outlines (boards/<board>/profile.js).
const GEO_LAYERS = [
  { key: "allBoundary", label: "Ward boundaries", color: LAYER_COLORS.allBoundary },
  ...(municipality.floorLayers || []),
];

// Module scope so the map is not remounted on every render (layer toggles,
// searches and filter changes previously rebuilt the whole Leaflet instance).
const Mymap = dynamic(() => import("@/components/map/map"), {
  loading: () => (
    <div className="map-placeholder">
      <span className="spinner" aria-hidden="true" />
      Loading the map…
    </div>
  ),
  ssr: false,
});

function MyPage() {
  const [centroidCoordinates, setCentroidCoordinates] = useState();
  const [categoryFilter, setCategoryFilter] = useState("");
  const [layerVisibility, setLayerVisibility] = useState(() =>
    Object.fromEntries(GEO_LAYERS.map((layer) => [layer.key, layer.key === "allBoundary"]))
  );

  const handleLayerToggle = (key) => {
    setLayerVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <main className="page">
      <PageHeader
        title="GIS map"
        description="Find a property on the map, or browse wards and floor outlines over satellite imagery."
        action="Search as a list"
        actionHref="/property-search-and-pay-tax"
      />
      <div className="gis-layout">
        <aside className="gis-panel">
          <details className="section" open>
            <summary>
              Find a place
              <Icon name="chevron-down" size={18} />
            </summary>
            <div className="section-body">
              <SearchFormMap
                setCentroidCoordinates={setCentroidCoordinates}
                setCategoryFilter={setCategoryFilter}
              />
            </div>
          </details>

          <details className="section" open>
            <summary>
              Map layers
              <Icon name="chevron-down" size={18} />
            </summary>
            <div className="section-body">
              {GEO_LAYERS.map((layer) => (
                <label key={layer.key} className="check" htmlFor={layer.key}>
                  <input
                    type="checkbox"
                    id={layer.key}
                    checked={layerVisibility[layer.key]}
                    onChange={() => handleLayerToggle(layer.key)}
                  />
                  {layer.label}
                  <span
                    className="layer-swatch"
                    style={{ background: layer.color }}
                    aria-hidden="true"
                  />
                </label>
              ))}
              <p className="field-hint">Floor outlines and property pins appear once you zoom in close.</p>
            </div>
          </details>
        </aside>

        <section className="panel gis-map" aria-label="Interactive property map">
          <div className="gis-map-canvas">
            <Mymap
              centroidCoordinates={centroidCoordinates}
              categoryFilter={categoryFilter}
              layerVisibility={layerVisibility}
              height="100%"
            />
          </div>
        </section>
      </div>
    </main>
  );
}

export default withAuth(MyPage);
