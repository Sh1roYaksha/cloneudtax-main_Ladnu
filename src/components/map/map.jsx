"use client";
import React, { useState, useEffect, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  LayersControl,
  GeoJSON,
  useMapEvents,
  Marker,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "leaflet/dist/leaflet.css";
import { FullscreenControl } from "react-leaflet-fullscreen";
import "react-leaflet-fullscreen/styles.css";
import { usePathname, useRouter } from "next/navigation";
import { useDataset } from "@/lib/staticData";
import { municipality } from "@/config/municipality";
import { categoryKey, formatRupees, hasValue } from "@/utils/format";
import { LAYER_COLORS, CATEGORY_COLORS } from "./layerColors";

const WARD_LABEL_ZOOM = 14;
const PROPERTY_ZOOM = 18; // pins and floor outlines appear from this zoom level

const MapControls = ({ setZoom, getMap }) => {
  const map = useMap();

  useEffect(() => {
    getMap(map);
  }, [map, getMap]);

  useMapEvents({
    zoomend: (e) => {
      setZoom(e.target.getZoom());
    },
  });

  return null;
};

// Pins are inline SVG, so the map makes no requests to third-party icon hosts.
const pinCache = {};
function pinIcon(category, emphasised = false) {
  const key = `${category}-${emphasised}`;
  if (!pinCache[key]) {
    const fill = CATEGORY_COLORS[category] || CATEGORY_COLORS.other;
    const [width, height] = emphasised ? [38, 48] : [28, 36];
    pinCache[key] = L.divIcon({
      className: "map-pin",
      iconSize: [width, height],
      iconAnchor: [width / 2, height],
      html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="${width}" height="${height}"><path d="M14 35S2 22.5 2 13.5a12 12 0 0 1 24 0C26 22.5 14 35 14 35z" fill="${fill}" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13.5" r="4.5" fill="#fff"/></svg>`,
    });
  }
  return pinCache[key];
}

// Built with DOM nodes (never innerHTML), so register values cannot inject markup.
function buildPopup(item, onOpen) {
  const root = document.createElement("div");
  root.className = "map-popup";

  const add = (parent, tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    parent.appendChild(node);
    return node;
  };

  if (item.property_photo_url) {
    let photo = item.property_photo_url;
    try {
      const parsed = JSON.parse(photo.replace(/'/g, '"'));
      photo = Array.isArray(parsed) ? parsed[0] : photo;
    } catch {
      // already a plain URL
    }
    const image = add(root, "img");
    image.src = photo;
    image.alt = "Photo of the property";
    image.loading = "lazy";
  }

  add(root, "p", "map-popup-uid", item.property_uid_service_no);
  const category = add(root, "p", "map-popup-cat");
  const dot = add(category, "span", "cat-dot");
  dot.dataset.cat = categoryKey(item.property_category);
  category.append(item.property_category || "Other");

  const list = add(root, "dl");
  const rows = [
    ["Owner", item.owner_name?.split(",")[0]?.trim()],
    ["Address", item.address_line_2],
    ["Plot area", hasValue(item.plot_area_in_sqyd) ? `${item.plot_area_in_sqyd} sq yd` : null],
    ["Amount due", hasValue(item.total_amount_due) ? formatRupees(item.total_amount_due) : null],
  ];
  rows.forEach(([label, value]) => {
    if (!hasValue(value)) return;
    const row = add(list, "div");
    add(row, "dt", "", label);
    add(row, "dd", "", value);
  });

  const button = add(root, "button", "btn btn--sm", "Open record");
  button.type = "button";
  button.addEventListener("click", onOpen);
  return root;
}

const MarkerWithPopup = ({ item, emphasised = false }) => {
  const router = useRouter();
  const map = useMap();

  if (!item?.centroid?.coordinates) return null;
  const position = [item.centroid.coordinates[1], item.centroid.coordinates[0]];

  const handleClick = () => {
    const open = () =>
      router.push(`/property/${encodeURIComponent(item.property_uid_service_no)}`);
    L.popup({ offset: [0, emphasised ? -40 : -28] })
      .setLatLng(position)
      .setContent(buildPopup(item, open))
      .openOn(map);
  };

  return (
    <Marker
      icon={pinIcon(categoryKey(item.property_category), emphasised)}
      position={position}
      title={item.property_uid_service_no}
      eventHandlers={{ click: handleClick }}
    />
  );
};

const WardMarkerWithContent = ({ centroid }) => {
  const icon = useMemo(() => {
    const label = document.createElement("span");
    label.textContent = centroid.properties.name;
    return L.divIcon({ className: "ward-label", iconSize: [0, 0], html: label });
  }, [centroid]);

  return (
    <Marker
      icon={icon}
      interactive={false}
      keyboard={false}
      position={[
        centroid.geometry.coordinates[1],
        centroid.geometry.coordinates[0],
      ]}
    />
  );
};

const droneTilesUrl = process.env.NEXT_PUBLIC_DRONE_TILES_URL || "";
const droneTilesTms = process.env.NEXT_PUBLIC_DRONE_TILES_TMS === "true";
const droneMaxZoom = Number(process.env.NEXT_PUBLIC_DRONE_MAX_ZOOM) || 20;
const droneMinZoom = Number(process.env.NEXT_PUBLIC_DRONE_MIN_ZOOM) || 14;
// "south,west,north,east". When set, Leaflet only requests tiles inside this
// box, so the browser does not fire 404 requests for tiles that do not exist.
const droneBounds = (() => {
  const parts = (process.env.NEXT_PUBLIC_DRONE_BOUNDS || "")
    .split(",")
    .map(Number);
  return parts.length === 4 && parts.every(Number.isFinite)
    ? [
        [parts[0], parts[1]],
        [parts[2], parts[3]],
      ]
    : undefined;
})();
const DRONE_OVERVIEW_LEVELS = 3;
const droneAttribution = `Drone survey, ${municipality.name}`;

// Stable reference: an inline array default is a new object every render and
// re-triggered the centring effect on each render.
const DEFAULT_CENTER = municipality.map.center;

const outline = (color, weight) => () => ({
  color,
  weight,
  fillColor: "transparent",
  fillOpacity: 0,
});

// One board-defined floor-wise outline. Its file is fetched once the layer is
// switched on, and drawn only when zoomed in to property level.
function FloorLayer({ layer, visible, zoomedIn }) {
  const data = useDataset(layer.key, visible);
  return visible && zoomedIn && data ? <GeoJSON data={data} style={outline(layer.color, 3)} /> : null;
}

export default function MyMap({
  centroidCoordinates = DEFAULT_CENTER,
  width = "100%",
  height = "100vh",
  categoryFilter,
  layerVisibility = {},
}) {
  const pathName = usePathname();
  const isRecordPage = pathName.includes("/property/");
  const staticPropertyDetails = useDataset("properties");
  const wardCentroids = useDataset("wardCentroids");
  const allBoundary = useDataset("wardBoundary", Boolean(layerVisibility.allBoundary));
  const [map, setMap] = useState(null);
  const [zoom, setZoom] = useState(13);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!map || !centroidCoordinates) return;

    const [lat, lng] = centroidCoordinates;
    const hasCustomCenter =
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      (lat !== DEFAULT_CENTER[0] || lng !== DEFAULT_CENTER[1]);

    if (hasCustomCenter) {
      map.flyTo([lat, lng], PROPERTY_ZOOM, { animate: true, duration: 1.2 });
    }
  }, [map, centroidCoordinates]);

  // Choosing a category brings the map close enough to show its pins.
  useEffect(() => {
    if (map && categoryFilter && map.getZoom() < PROPERTY_ZOOM) {
      map.setZoom(PROPERTY_ZOOM);
    }
  }, [map, categoryFilter]);

  const propertyDetails = useMemo(() => {
    if (!staticPropertyDetails) return [];
    return categoryFilter
      ? staticPropertyDetails.filter(
          (obj) => obj.usage_category?.toLowerCase() === categoryFilter.toLowerCase()
        )
      : staticPropertyDetails;
  }, [categoryFilter, staticPropertyDetails]);

  const recordProperty = useMemo(() => {
    if (!isRecordPage || !staticPropertyDetails) return null;
    const uid = decodeURIComponent(pathName.split("/").pop());
    return staticPropertyDetails.find((item) => item.property_uid_service_no === uid) || null;
  }, [isRecordPage, pathName, staticPropertyDetails]);

  const tileEvents = {
    loading: () => setLoading(true),
    load: () => setLoading(false),
  };
  const levelsToGo = PROPERTY_ZOOM - zoom;

  return (
    <div className="map-wrap" style={{ height, width }}>
      {loading && (
        <div className="map-loading" role="status">
          <span className="spinner" aria-hidden="true" />
          Loading imagery
        </div>
      )}
      <MapContainer
        center={centroidCoordinates}
        zoom={zoom}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
      >
        <LayersControl position="topright">
          <LayersControl.BaseLayer name="Street map">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
              attribution="&copy; OpenStreetMap contributors"
              eventHandlers={tileEvents}
            />
          </LayersControl.BaseLayer>

          <LayersControl.BaseLayer checked name="Satellite">
            <TileLayer
              url="https://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}"
              maxZoom={20}
              subdomains={["mt0", "mt1", "mt2", "mt3"]}
              eventHandlers={tileEvents}
            />
          </LayersControl.BaseLayer>
          {droneTilesUrl && (
            <LayersControl.Overlay name="Drone imagery">
              <TileLayer
                url={droneTilesUrl}
                // The tiles start at droneMinZoom. Leaflet greys out a layer's
                // checkbox below its minZoom, and the map opens one level
                // further out, so the layer could not be switched on until the
                // visitor zoomed in. Allow it a few levels earlier and let
                // Leaflet scale the coarsest tiles down to fit.
                minZoom={Math.max(droneMinZoom - DRONE_OVERVIEW_LEVELS, 0)}
                minNativeZoom={droneMinZoom}
                maxZoom={22}
                maxNativeZoom={droneMaxZoom}
                tms={droneTilesTms}
                bounds={droneBounds}
                attribution={droneAttribution}
              />
            </LayersControl.Overlay>
          )}
        </LayersControl>

        {/* Only render GeoJSON layers if toggled on */}
        {layerVisibility.allBoundary && allBoundary && (
          <GeoJSON data={allBoundary} style={outline(LAYER_COLORS.allBoundary, 2)} />
        )}
        {(municipality.floorLayers || []).map((layer) => (
          <FloorLayer
            key={layer.key}
            layer={layer}
            visible={Boolean(layerVisibility[layer.key])}
            zoomedIn={zoom >= PROPERTY_ZOOM}
          />
        ))}

        {isRecordPage ? (
          <MarkerWithPopup item={recordProperty} emphasised />
        ) : (
          <MarkerClusterGroup chunkedLoading>
            {zoom >= PROPERTY_ZOOM &&
              propertyDetails.map((item) => (
                <MarkerWithPopup key={item.property_uid_service_no} item={item} />
              ))}
          </MarkerClusterGroup>
        )}
        {/* Ward names crowd each other when the whole town is in view. */}
        {zoom >= WARD_LABEL_ZOOM &&
          wardCentroids?.features.map((centroid, index) => (
            <WardMarkerWithContent key={index} centroid={centroid} />
          ))}

        <MapControls setZoom={setZoom} getMap={setMap} />
        <FullscreenControl position="topleft" />
      </MapContainer>
      {!isRecordPage && levelsToGo > 0 && (
        <div className="map-zoom-hint">
          Zoom in {levelsToGo} more {levelsToGo === 1 ? "level" : "levels"} to see property pins
        </div>
      )}
    </div>
  );
}
