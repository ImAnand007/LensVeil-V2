import { NextRequest } from "next/server";
import { renderSampleTile } from "@/lib/sampleTile";

export async function GET(req: NextRequest) {
  const svg = renderSampleTile(req.nextUrl.searchParams.get("id") ?? "solo-p1");
  if (!svg) return new Response("Unknown sample frame", { status: 400 });

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}
