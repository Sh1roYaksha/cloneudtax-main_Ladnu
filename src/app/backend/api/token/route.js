// POST /backend/api/token/  { username, password } -> { access, user }
// Same request and response shape the login form used with the old API.
import { checkPassword, isConfigured, issueToken } from "@/lib/staffAuth";

export async function POST(request) {
  if (!isConfigured()) {
    return Response.json({ detail: "staff sign-in is not set up for this portal yet." }, { status: 503 });
  }
  const { username, password } = await request.json().catch(() => ({}));
  if (!username || !password || !checkPassword(username, password)) {
    return Response.json({ detail: "wrong email or password." }, { status: 401 });
  }
  const email = String(username).trim().toLowerCase();
  return Response.json({ access: issueToken(email), user: { username: email } });
}
