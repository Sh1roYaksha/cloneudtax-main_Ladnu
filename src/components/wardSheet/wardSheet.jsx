import { getWardMap } from "@/lib/wardMap";

/**
 * The municipality's ward boundaries as line art, drawn from the same
 * GeoJSON the GIS map uses. Wards that have property records on the
 * register are filled in.
 *
 * `labels` adds ward numbers; `animated` plays the one-time draw-in.
 */
export default function WardSheet({ labels = true, animated = true, className = "" }) {
  const map = getWardMap();
  if (!map) return null;

  const padding = 14;
  const viewBox = `${-padding} ${-padding} ${map.width + padding * 2} ${map.height + padding * 2}`;

  return (
    <svg
      className={`ward-sheet${animated ? " ward-sheet--animated" : ""} ${className}`.trim()}
      viewBox={viewBox}
      role="img"
      aria-label={`Outline map of the ${map.wards.length} municipal wards`}
      preserveAspectRatio="xMidYMid meet"
    >
      <g className="ward-sheet-lines">
        {map.wards.map((ward, index) => (
          <path
            key={ward.number}
            d={ward.d}
            pathLength="1"
            className={ward.properties ? "has-records" : undefined}
            style={animated ? { animationDelay: `${index * 14}ms` } : undefined}
          />
        ))}
      </g>
      {labels && (
        <g className="ward-sheet-labels" aria-hidden="true">
          {map.wards.map((ward) =>
            (ward.roomy || ward.properties) && (ward.x || ward.y) ? (
              <text
                key={ward.number}
                x={ward.x}
                y={ward.y}
                className={ward.properties ? "has-records" : undefined}
              >
                {ward.number}
              </text>
            ) : null
          )}
        </g>
      )}
    </svg>
  );
}
