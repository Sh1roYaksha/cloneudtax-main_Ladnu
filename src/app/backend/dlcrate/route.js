// GET /backend/dlcrate?year=&colony_name=  -> { success, data }
// Served from the board's bundled DLC rates.
import rates from "@board/dlc_rates.json";

export function GET(request) {
  const params = new URL(request.url).searchParams;
  const year = params.get("year") || "";
  const colony = (params.get("colony_name") || "").toLowerCase();
  const data = rates.filter(
    (r) => (!year || r.year === year) && (!colony || r.colony_name.toLowerCase().includes(colony))
  );
  return Response.json({ success: true, data });
}
