import { NextResponse } from "next/server";
import { getJobs } from "@/lib/jobs";

// Written to /data/jobs.json at build time. The Pages workflow rebuilds every
// 6 hours, so the snapshot stays fresh without a server.
export const dynamic = "force-static";

export async function GET() {
  let jobs: Awaited<ReturnType<typeof getJobs>> = [];
  try {
    jobs = await getJobs();
  } catch {
    jobs = [];
  }
  return NextResponse.json({ updatedAt: new Date().toISOString(), jobs });
}
