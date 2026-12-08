"use client";

import { useEffect, useState } from "react";
import municipality from "@/config/municipality";

/**
 * Runtime loader for the board's static datasets in /public/data.
 *
 * public/data/ is filled at build time from boards/<board>/data/ by
 * scripts/prepare-board.mjs. The files are fetched on demand, once per page
 * load, and shared between every component that asks for them.
 */
export const DATASETS = {
  properties: "/data/property_details.json",
  floors: "/data/floor_detail.json",
  wardCentroids: "/data/ward_centroids.json",
  wardBoundary: "/data/all_ward_boundary.json",
  // Floor-wise outlines are listed per board, keyed by their layer key.
  ...Object.fromEntries(
    (municipality.floorLayers || []).map((layer) => [layer.key, `/data/${layer.file}`])
  ),
};

const cache = new Map();

export function loadDataset(name) {
  const url = DATASETS[name];
  if (!url) return Promise.reject(new Error(`Unknown dataset "${name}"`));

  if (!cache.has(name)) {
    const request = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`${url} responded ${res.status}`);
        return res.json();
      })
      .catch((err) => {
        cache.delete(name); // allow a retry on the next call
        throw err;
      });
    cache.set(name, request);
  }
  return cache.get(name);
}

/**
 * React hook: returns the dataset once loaded, `null` while loading.
 * Pass `enabled = false` to defer the request (e.g. a hidden map layer).
 */
export function useDataset(name, enabled = true) {
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    loadDataset(name)
      .then((value) => {
        if (active) setData(value);
      })
      .catch((err) => console.error(`Failed to load dataset "${name}":`, err));
    return () => {
      active = false;
    };
  }, [name, enabled]);

  return data;
}

/** Find the property whose UID matches exactly (ignoring case and spaces). */
export async function findPropertyByUid(query) {
  const text = (query ?? "").toString().trim().toLowerCase();
  if (!text) return null;
  const properties = await loadDataset("properties");
  return (
    properties.find(
      (item) => (item.property_uid_service_no ?? "").toLowerCase() === text
    ) || null
  );
}
