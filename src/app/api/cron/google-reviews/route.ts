import { NextResponse } from "next/server";
import { syncGoogleReviews } from "@/lib/google-reviews";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const authorization = request.headers.get("authorization");
    if (authorization !== `Bearer ${secret}`) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }
  }

  try {
    const result = await syncGoogleReviews();
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: "missing-config" }, { status: 200 });
    }
    return NextResponse.json({ ok: true, count: result.count, rating: result.rating, total: result.total });
  } catch (error) {
    console.error("Cron de reseñas de Google falló.", error);
    return NextResponse.json({ ok: false, error: "sync-failed" }, { status: 500 });
  }
}
