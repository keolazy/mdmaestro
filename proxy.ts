import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

function constantTimeMatch(actual: string, expected: string) {
  const actualHash = createHash("sha256").update(actual).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(actualHash, expectedHash);
}

export function proxy(request: NextRequest) {
  const username = process.env.SITE_GATE_USERNAME;
  const password = process.env.SITE_GATE_PASSWORD;

  if (!username || !password) {
    return new Response("Site access protection is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const authorization = request.headers.get("authorization") ?? "";
  const credentials = authorization.match(/^Basic\s+(.+)$/i)?.[1];
  let supplied = "";

  if (credentials) {
    try {
      supplied = Buffer.from(credentials, "base64").toString("utf8");
    } catch {
      supplied = "";
    }
  }

  if (constantTimeMatch(supplied, `${username}:${password}`)) {
    return NextResponse.next();
  }

  return new Response("Authentication required.", {
    status: 401,
    headers: {
      "Cache-Control": "no-store",
      "WWW-Authenticate": 'Basic realm="MDMaestro", charset="UTF-8"',
    },
  });
}

export const config = {
  matcher: ["/:path*"],
};
