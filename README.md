# White-label Municipal Property Tax Portal

A Next.js portal for municipal boards to publish property search, tax payment, GIS and citizen-support services. This repository is the Ladnu Municipal Board deployment; board-facing content lives in `boards/ladnu/`.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Boards (municipalities)

Each municipality is a folder under `boards/`: its profile, DLC rates and data
files. `NEXT_PUBLIC_BOARD` picks one (default `ladnu`).

```bash
NEXT_PUBLIC_BOARD=ladnu npm run check-board -- --check   # check a board's data
NEXT_PUBLIC_BOARD=ladnu npm run dev                      # run a board locally
```

`npm run dev` and `npm run build` first check the selected board's data and
copy it into `public/data/` (generated, not committed). A board with missing
files, missing fields, duplicate property IDs, non-WGS84 coordinates or
mismatched wards fails the build with a list of the problems.

See [boards/README.md](boards/README.md) to add a board or update its data.

### Configuration reference

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_MUNICIPALITY_NAME` | Full board name shown in navigation, footer and metadata |
| `NEXT_PUBLIC_MUNICIPALITY_SHORT_NAME` | Compact name used in headings |
| `NEXT_PUBLIC_API_BASE_URL` | Board API base URL |
| `NEXT_PUBLIC_PORTAL_URL` | Public citizen portal URL |
| `NEXT_PUBLIC_MUNICIPALITY_LOGO` | Logo path or URL |
| `NEXT_PUBLIC_CONTACT_*` | Office contact details |
| `NEXT_PUBLIC_WARD_COUNT` | Ward count used in the board profile |

### Architecture notes

- `boards/<board>/profile.mjs` holds board-facing content; `src/config/municipality.js` reads it through the `@board` alias (set in `next.config.mjs`) and applies the environment overrides.
- `src/utils/axioInstance/axiosInstance.js` reads the API base URL from that configuration.
- Layout metadata, favicon, navbar, footer, hero, area details, FAQs and contact section all consume the configuration.
- `scripts/prepare-board.mjs` checks the board's data and copies it to `public/data/`; `src/lib/staticData.js` loads it from there with a shared in-memory cache (`useDataset` hook / `loadDataset` function).
- The GIS map's floor-wise layers, opening position and coordinate example come from the profile.

## Scripts

```bash
npm run dev           # development server (prepares the board first)
npm run build         # production build (prepares the board first)
npm run start         # production server
npm run check-board   # check the board's data and copy it to public/data/
```

## Design system

The interface is one hand-written stylesheet, `src/app/globals.css`, with no CSS framework.

- **Colour.** Tokens at the top of the file: indigo (`--neel-*`) for structure, marigold (`--genda`) for the main action, red oxide (`--geru`) only for money owed, green (`--neem`) only for money settled. Property categories keep one colour each (`--cat-*`) across tables, the home-page bar and map pins.
- **Type.** Anek Latin, self-hosted from `src/fonts/` (SIL Open Font License, see `OFL.txt`): a variable text face and a condensed bold display cut.
- **Icons.** Inline SVG from `src/components/icon/icon.jsx`.
- **Building blocks.** `.btn`, `.input` / `.select` inside `.field`, `.panel`, `.data-table` (add `.stack-table` to turn rows into cards on phones), `.section` for collapsible record blocks, `.dialog`.
- **Ward map.** `src/lib/wardMap.js` simplifies the ward GeoJSON into SVG paths while the page is built; `src/components/wardSheet/wardSheet.jsx` renders it.
