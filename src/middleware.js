import { NextResponse } from "next/server";

const EXPIRY_TIMESTAMP = process.env.EXPIRY_TIMESTAMP
  ? new Date(process.env.EXPIRY_TIMESTAMP)
  : null;

const ALLOWED_IPS = (process.env.ALLOWED_IPS || "").split(",");

export function middleware(request) {
  const now = new Date();

  // Before expiry: allow everyone
  if (!EXPIRY_TIMESTAMP || now < EXPIRY_TIMESTAMP) {
    return NextResponse.next();
  }

  // After expiry: restrict to allowed IPs
  // x-forwarded-for can be a list ("client, proxy1, proxy2"); the client is first.
  const userIP =
    request.ip || (request.headers.get("x-forwarded-for") || "").split(",")[0];

  if (ALLOWED_IPS.includes(userIP.trim())) {
    return NextResponse.next();
  }

  return new NextResponse("Access Expired. Only owner can access.", {
    status: 403,
  });
}

export const config = {
  // Skip build assets and images so they are served straight from the CDN.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|.*\\.(?:svg|png|jpg|jpeg|webp|avif|ico)$).*)",
  ],
};
