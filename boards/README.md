# Boards

One folder per municipal board. The build uses the folder named by
`NEXT_PUBLIC_BOARD` (default `ladnu`).

```
boards/<board>/
  profile.mjs                 name, contacts, statistics, history, map centre, floor layers
  dlc_rates.json              DLC rates, bundled into the app
  data/
    property_details.json     one record per property
    floor_detail.json         one record per floor
    ward_centroids.json       GeoJSON points, one per ward
    all_ward_boundary.json    GeoJSON polygons, one per ward
    <floor layers>.json       optional, listed in profile.floorLayers
```

Every board uses the same file formats as the Ratangarh portal's data, which is
the reference; `scripts/prepare-board.mjs` holds the expected field lists.

## Adding or updating a board's data

1. Put the files in `boards/<board>/` with the names above.
2. Run the check:

   ```bash
   NEXT_PUBLIC_BOARD=<board> npm run check-board -- --check
   ```

   It fails, and lists every problem, when:
   - a file is missing or is not valid JSON
   - a property, floor or DLC record lacks a field of the reference format
   - a `property_uid_service_no` is blank or repeated
   - coordinates are not WGS84 longitude/latitude (re-project to EPSG:4326)
   - a ward is in `ward_centroids.json` (`ward`) but not `all_ward_boundary.json` (`WARD`), or the other way round
   - a profile value the app needs (name, district, API URL, logo, map centre) is empty

   It warns, without failing, about extra fields, floors whose `property`
   matches no `property_uid_service_no`, and a ward count that differs from
   the profile.
3. Preview it: `NEXT_PUBLIC_BOARD=<board> npm run dev`.

Keep the JSON minified and coordinates rounded to 7 decimals.

## Records in the data files

| File | Linked by |
| --- | --- |
| `floor_detail.json` | `property` = the property's `property_uid_service_no` |
| `property_details.json` | `ward` matches the ward numbers in the GeoJSON files |
| Year-wise ledger | `fy_YYYY_YYYY_debit` / `_credit` / `_balance` columns on each property |

## Deploying a new board

Create a Vercel project from this repository and set, at minimum,
`NEXT_PUBLIC_BOARD=<board>`. The board's API, domain and drone imagery
settings (`NEXT_PUBLIC_DRONE_*`) go in the same project's environment
variables.
