import fs from "node:fs";
import path from "node:path";

/**
 * Turns the board's ward-boundary GeoJSON into lightweight SVG line art.
 *
 * Runs on the server while the page is prerendered, so visitors get a few
 * kilobytes of path data instead of the 160 kB boundary file. public/data is
 * filled from boards/<board>/data/ before the build, so the drawing follows
 * the selected board.
 */

const DATA_DIR = path.join(process.cwd(), "public", "data");
const VIEW_WIDTH = 1000;
const TOLERANCE = 1.2; // SVG units; below roughly a pixel at display size
const LABEL_ROOM = 72; // smallest ward extent, in SVG units, that fits a number

const readJson = (name) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), "utf8"));
  } catch {
    return null;
  }
};

// Ramer–Douglas–Peucker line simplification.
function simplify(points, tolerance) {
  if (points.length < 4) return points;
  const last = points.length - 1;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[last] = 1;

  // A ring starts and ends on the same point, which gives the algorithm no
  // baseline to measure from. Split it at the point farthest from the start.
  let pivot = 0;
  let reach = 0;
  for (let i = 1; i < last; i++) {
    const distance = Math.hypot(points[i][0] - points[0][0], points[i][1] - points[0][1]);
    if (distance > reach) {
      reach = distance;
      pivot = i;
    }
  }
  keep[pivot] = 1;
  const stack = [
    [0, pivot],
    [pivot, last],
  ];
  while (stack.length) {
    const [first, end] = stack.pop();
    const [x1, y1] = points[first];
    const [x2, y2] = points[end];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.hypot(dx, dy) || 1;
    let worst = 0;
    let index = -1;
    for (let i = first + 1; i < end; i++) {
      const distance =
        Math.abs(dy * points[i][0] - dx * points[i][1] + x2 * y1 - y2 * x1) /
        length;
      if (distance > worst) {
        worst = distance;
        index = i;
      }
    }
    if (worst > tolerance && index > -1) {
      keep[index] = 1;
      stack.push([first, index], [index, end]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

const wardNumber = (name) => Number(String(name || "").replace(/\D+/g, "")) || 0;

let cached;

export function getWardMap() {
  if (cached !== undefined) return cached;

  const boundary = readJson("all_ward_boundary.json");
  if (!boundary?.features?.length) {
    cached = null;
    return cached;
  }
  const centroids = readJson("ward_centroids.json");
  const properties = readJson("property_details.json") || [];

  const polygonsOf = (geometry) =>
    geometry.type === "MultiPolygon" ? geometry.coordinates : [geometry.coordinates];

  let west = Infinity;
  let east = -Infinity;
  let south = Infinity;
  let north = -Infinity;
  boundary.features.forEach((feature) =>
    polygonsOf(feature.geometry).forEach((polygon) =>
      polygon[0].forEach(([lng, lat]) => {
        west = Math.min(west, lng);
        east = Math.max(east, lng);
        south = Math.min(south, lat);
        north = Math.max(north, lat);
      })
    )
  );

  // Equirectangular projection, corrected for latitude so shapes keep their proportions.
  const stretch = Math.cos(((south + north) / 2) * (Math.PI / 180));
  const scale = VIEW_WIDTH / ((east - west) * stretch);
  const height = Math.round((north - south) * scale);
  const project = ([lng, lat]) => [
    (lng - west) * stretch * scale,
    (north - lat) * scale,
  ];

  const propertyCount = {};
  properties.forEach((property) => {
    const ward = wardNumber(property.ward);
    if (ward) propertyCount[ward] = (propertyCount[ward] || 0) + 1;
  });

  const labelPoint = {};
  centroids?.features?.forEach((feature) => {
    labelPoint[wardNumber(feature.properties.ward || feature.properties.name)] =
      project(feature.geometry.coordinates);
  });

  const wards = boundary.features
    .map((feature) => {
      const number = wardNumber(feature.properties.WARD || feature.properties.NAME);
      const d = polygonsOf(feature.geometry)
        .map((polygon) => {
          const ring = simplify(polygon[0].map(project), TOLERANCE);
          return (
            "M" +
            ring.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") +
            "Z"
          );
        })
        .join("");
      const [x, y] = labelPoint[number] || [0, 0];
      // Only wards big enough to hold their number get a label on the drawing.
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      polygonsOf(feature.geometry).forEach((polygon) =>
        polygon[0].map(project).forEach(([px, py]) => {
          minX = Math.min(minX, px);
          maxX = Math.max(maxX, px);
          minY = Math.min(minY, py);
          maxY = Math.max(maxY, py);
        })
      );
      return {
        number,
        d,
        roomy: Math.min(maxX - minX, maxY - minY) > LABEL_ROOM,
        x: Number(x.toFixed(1)),
        y: Number(y.toFixed(1)),
        properties: propertyCount[number] || 0,
      };
    })
    .sort((a, b) => a.number - b.number);

  cached = {
    width: VIEW_WIDTH,
    height,
    wards,
    recordCount: properties.length,
    sampleUid: properties[0]?.property_uid_service_no || "",
  };
  return cached;
}
